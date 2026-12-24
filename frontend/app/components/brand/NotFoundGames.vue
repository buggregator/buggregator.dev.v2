<script setup lang="ts">
import BugYard from '~/components/brand/BugYard.vue'
import GameIcon from '~/components/brand/GameIcon.vue'
import GameStage from '~/components/brand/GameStage.vue'
import { STAGE_GAMES } from '~/data/not-found-games'
import { DEFAULT_GAME, GAMES, keepGame, readGame, type GameId } from '~/shared/lib/brand/games/choice'

// The 404 page: three buttons choose the game, the slot is the text and the
// links of the page and stands in every one. The server renders the aeroplane;
// the kept choice is read after mount, and until then no game is loaded.
const { t } = useI18n()

const chosen = ref<GameId>(DEFAULT_GAME)
const isReady = ref(false)
const isByPointer = ref(false)
const hasSound = ref(false)
const source = computed(() => (chosen.value in STAGE_GAMES ? STAGE_GAMES[chosen.value as keyof typeof STAGE_GAMES] : undefined))

onMounted(() => {
  chosen.value = readGame(() => localStorage)
  isReady.value = true
})

function choose(game: GameId, event: MouseEvent) {
  isByPointer.value = event.detail > 0 // 0: the button was pressed with a key, the focus stays on it
  chosen.value = game
  keepGame(() => localStorage, game)
}
</script>

<template>
  <div class="games">
    <div class="games__bar">
      <div class="games__list" role="group" :aria-label="t('notFound.games.switch')">
        <button v-for="game in GAMES" :key="game" type="button" class="games__button hold" :aria-pressed="chosen === game" @click="choose(game, $event)">
          <GameIcon :game="game" />
          {{ t(`notFound.games.${game}`) }}
        </button>
      </div>
      <button v-if="source?.hasSound" type="button" class="games__sound" :aria-pressed="hasSound" :aria-label="t('notFound.games.sound')" :title="t('notFound.games.sound')" @click="hasSound = !hasSound">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" />
          <path v-if="hasSound" d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.300a8 8 0 0 1 0 11.400" />
          <path v-else d="m16.500 9.700 4.600 4.600m0-4.600-4.600 4.600" />
        </svg>
      </button>
    </div>
    <BugYard v-if="chosen === 'plane'" :is-on="isReady"><slot /></BugYard>
    <GameStage v-else-if="source" :key="chosen" :source="source" :name="t(`notFound.games.${chosen}`)" :has-sound="hasSound" :is-focused="isByPointer"><slot /></GameStage>
    <section v-else class="games__soon">
      <slot />
      <p>{{ t('notFound.games.soon') }}</p>
    </section>
  </div>
</template>

<style scoped>
.games {
  --games-bar: 76px;

  padding-top: 64px;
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

.games__soon {
  display: grid;
  gap: 20px;
  align-content: center;
  justify-items: center;
  min-height: calc(100svh - 64px - var(--games-bar));
  padding: 24px 20px;
  text-align: center;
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
