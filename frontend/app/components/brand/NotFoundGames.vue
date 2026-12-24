<script setup lang="ts">
import BugYard from '~/components/brand/BugYard.vue'
import GameIcon from '~/components/brand/GameIcon.vue'
import GameStage from '~/components/brand/GameStage.vue'
import StarButton from '~/components/brand/StarButton.vue'
import { STAGE_GAMES } from '~/data/not-found-games'
import { GAMES, randomGame, type GameId } from '~/shared/lib/brand/games/choice'

// The 404 page: every visit opens a random game of the three, the buttons choose
// another one, and the slot is the text and the links of the page in each. The
// server cannot know the game: it renders the aeroplane, which a browser with
// scripts keeps out of sight until the game is drawn by lot (`is-waiting`).
const STAR_AFTER = 10 // beetles shot down from the aeroplane: it has no end of a round
const { t } = useI18n()
const { trackEvent } = useGtag()

const chosen = ref<GameId>('plane')
const isReady = ref(false)
const isByMouse = ref(false)
const hasSound = ref(false)
const starCall = ref<'later' | 'shown' | 'closed'>('later')
const source = computed(() => (chosen.value === 'plane' ? undefined : STAGE_GAMES[chosen.value]))

onMounted(() => {
  chosen.value = randomGame()
  isReady.value = true
  trackEvent('game_open', { game: chosen.value, game_choice: 'random' })
})

function choose(game: GameId, event: MouseEvent) {
  if (game === chosen.value) return
  // A mouse starts the round at once. A key keeps the focus on the button, and on a phone the game may be below the screen.
  isByMouse.value = event.detail > 0 && (event as PointerEvent).pointerType === 'mouse'
  if (starCall.value === 'shown') starCall.value = 'closed' // the tally starts anew, the call does not come back
  chosen.value = game
  trackEvent('game_open', { game, game_choice: 'hand' })
}

function onCaught(count: number) {
  if (count === STAR_AFTER && starCall.value === 'later') starCall.value = 'shown'
}
</script>

<template>
  <div class="games" :class="{ 'is-waiting': !isReady }">
    <div class="games__bar">
      <div class="games__list" role="group" :aria-label="t('notFound.games.switch')">
        <button v-for="game in GAMES" :key="game" type="button" class="games__button hold" :aria-pressed="isReady && chosen === game" @click="choose(game, $event)">
          <GameIcon :game="game" />
          {{ t(`notFound.games.${game}`) }}
        </button>
      </div>
      <button v-if="source" type="button" class="games__sound" :aria-pressed="hasSound" :aria-label="t('notFound.games.sound')" :title="t('notFound.games.sound')" @click="hasSound = !hasSound">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" />
          <path v-if="hasSound" d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.300a8 8 0 0 1 0 11.400" />
          <path v-else d="m16.500 9.700 4.600 4.600m0-4.600-4.600 4.600" />
        </svg>
      </button>
    </div>
    <div class="games__stage">
      <BugYard v-if="chosen === 'plane'" :is-on="isReady" @caught="onCaught"><slot /></BugYard>
      <GameStage v-else-if="source" :key="chosen" :source="source" :name="t(`notFound.games.${chosen}`)" :place="`404_${chosen}`" :has-sound="hasSound" :is-started="isByMouse"><slot /></GameStage>
    </div>
    <div v-if="chosen === 'plane' && starCall === 'shown'" class="games__star" role="status">
      <p>{{ t('notFound.games.ten') }}</p>
      <StarButton place="404_plane" />
      <button type="button" class="games__close" :aria-label="t('notFound.games.close')" @click="starCall = 'closed'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.games {
  --games-bar: 76px;

  padding-top: 64px;
}

/* Another game may come out: nothing of the aeroplane is seen before that. Should the script never come, it shows by itself. */
@media (scripting: enabled) {
  .is-waiting .games__stage {
    visibility: hidden;
    animation: games-show 0s 3s forwards;
  }
}

@keyframes games-show {
  to { visibility: visible; }
}

.games__star {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 6;
  display: grid;
  gap: 12px;
  max-width: calc(100vw - 40px);
  padding: 18px 20px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
}

.games__star p {
  padding-right: 36px;
  font-weight: 600;
}

.games__close {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: var(--text-2);
}

.games__close svg {
  width: 20px;
  height: 20px;
}

.games__bar {
  position: relative;
  z-index: 5;
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  height: var(--games-bar);
  padding: 0 20px;
}

.games__list {
  display: flex;
  gap: 4px;
}

/* Buttons that nothing would answer. */
@media (scripting: none) {
  .games__list {
    display: none;
  }
}

.games__button {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  height: 52px;
  padding: 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-2);
}

.games__button:is(:hover, [aria-pressed="true"]) {
  color: var(--text);
}

.games__button svg {
  width: 48px;
  height: 32px;
}

.games__sound {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: var(--text-2);
  border-radius: var(--r);
}

.games__sound:hover {
  color: var(--text);
  background: var(--surface-2);
}

.games__sound svg {
  width: 22px;
  height: 22px;
}

@media (max-width: 700px) {
  .games__bar {
    gap: 0;
    padding: 0 8px;
  }

  .games__button {
    flex-direction: column;
    gap: 4px;
    justify-content: center;
    height: 64px;
    padding: 0 9px;
    font-size: 13px;
    line-height: 16px;
  }

  .games__button svg {
    width: 42px;
    height: 28px;
  }
}
</style>
