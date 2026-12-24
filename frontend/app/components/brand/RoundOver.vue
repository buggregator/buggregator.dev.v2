<script setup lang="ts">
import StarButton from '~/components/brand/StarButton.vue'
import type { RoundEnd } from '~/shared/lib/brand/games/stage'

// The end of a round, the same for every game: the result, another round, a star.
// The game itself says the result aloud, so this block is no live region.
defineProps<{ end: RoundEnd, place: string }>()
defineEmits<{ again: [] }>()
const { t } = useI18n()
</script>

<template>
  <div class="round-over">
    <p class="round-over__title">{{ end.title }}</p>
    <p class="round-over__result">{{ end.result }}</p>
    <button type="button" class="btn" @click="$emit('again')">{{ t('notFound.games.again') }}</button>
    <StarButton :place="place" />
  </div>
</template>

<style scoped>
.round-over {
  position: absolute;
  top: 43%;
  left: 50%;
  z-index: 2;
  display: grid;
  gap: 10px;
  justify-items: stretch;
  width: min(360px, 100% - 40px);
  padding: 20px;
  text-align: center;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  border-radius: 14px;
  translate: -50% -50%;
}

.round-over__title {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.035em;
  text-wrap: balance;
}

.round-over__result {
  margin-bottom: 4px;
  color: var(--text-2);
}
</style>
