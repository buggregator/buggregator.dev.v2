<script setup lang="ts">
import RoundOver from '~/components/brand/RoundOver.vue'
import type { StageGame } from '~/data/not-found-games'
import { gameStage, type RoundEnd } from '~/shared/lib/brand/games/stage'

// One game of the 404 page beside its text (the slot). The game is a module: it
// comes when this component is mounted and leaves nothing when it goes. The
// component owns the place, the loading and failed states and the end of a round.
const props = defineProps<{ source: StageGame, name: string, place: string, hasSound: boolean, isStarted?: boolean }>()
const { t, locale } = useI18n()

const root = ref<HTMLElement | null>(null)
const state = ref<'loading' | 'playing' | 'failed'>('loading')
const end = ref<RoundEnd | null>(null)
const stage = gameStage()

onMounted(async () => {
  const place = root.value!
  let words: Record<string, Record<string, string>> = {}
  try {
    const isPlaying = await stage.play(
      async () => {
        const { game, texts } = await props.source.load()
        words = texts
        return game
      },
      place,
      () => ({
        texts: words[locale.value] ?? words.en!,
        theme: place.closest<HTMLElement>('[data-theme]')?.dataset.theme === 'light' ? 'light' : 'dark',
        sound: props.hasSound,
        pageKeys: true,
        onOver: (result) => { end.value = result },
        onPlay: () => { end.value = null },
      }),
    )
    if (!isPlaying) return
    state.value = 'playing'
    if (props.isStarted) stage.begin()
  }
  catch { state.value = 'failed' }
})
watch(() => props.hasSound, stage.setSound)
onBeforeUnmount(stage.stop)
</script>

<template>
  <section class="game-stage">
    <div class="game-stage__text">
      <p class="game-stage__code">404</p>
      <slot />
    </div>
    <div class="game-stage__side" role="group" :aria-label="name">
      <div ref="root" class="game-stage__root" />
      <RoundOver v-if="end" :end="end" :place="place" @again="stage.begin" />
      <p v-if="state !== 'playing'" class="game-stage__note" role="status">{{ t(`notFound.games.${state}`) }}</p>
    </div>
  </section>
</template>

<style scoped>
.game-stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 40px;
  align-items: center;
  max-width: 1520px;
  min-height: calc(100svh - 64px - var(--games-bar));
  margin: 0 auto;
  padding: 16px 56px 36px;
}

.game-stage__code {
  font: 500 15px/20px var(--mono);
  color: var(--text-3);
}

.game-stage__side {
  position: relative;
  display: grid;
  justify-items: center;
  min-width: 0;
}

.game-stage__root {
  /* The site's `--brace` is a picture, a game wants a colour. */
  --brace: var(--action);

  width: 100%;
}

.game-stage__note {
  color: var(--text-2);
}

.game-stage__text :deep(h1) {
  margin-top: 18px;
  font-size: clamp(44px, 4.7vw, 72px);
  line-height: 1;
}

.game-stage__text :deep(.lead) {
  max-width: 25em;
  margin-top: 20px;
  font-size: 20px;
  color: var(--text-2);
}

.game-stage__text :deep(.go) {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}

@media (max-width: 900px) {
  .game-stage {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
    align-content: start;
    padding: 8px 20px 24px;
  }

  .game-stage__root {
    --bleed: 20px;
    --max: 56dvh;
  }

  .game-stage__text :deep(h1) {
    margin-top: 4px;
    font-size: clamp(34px, 9.6vw, 60px);
  }

  .game-stage__text :deep(.lead) {
    margin-top: 8px;
    font-size: 16px;
    line-height: 24px;
  }

  .game-stage__text :deep(.go) {
    gap: 8px;
    margin-top: 14px;
  }

  .game-stage__text :deep(.btn) {
    min-height: 44px;
    padding: 0 14px;
    font-size: 15px;
  }
}
</style>
