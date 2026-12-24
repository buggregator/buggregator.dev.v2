<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEED_ICONS } from '~/components/features/feed-filters/icons'

defineProps<{ id: number, isOnTop?: boolean, isFavorite: boolean }>()
defineEmits<{ keep: [id: number], favorite: [id: number] }>()
</script>

<template>
  <span class="row-actions">
    <button type="button" :data-keep="id" :aria-pressed="!!isOnTop" aria-label="Keep on top of the list" @click="$emit('keep', id)"><FeatureIcon :svg="FEED_ICONS.onTop" /></button>
    <button type="button" class="row-actions__favorite" :aria-pressed="isFavorite" aria-label="Favorite" @click="$emit('favorite', id)"><FeatureIcon :svg="FEED_ICONS.star" /></button>
  </span>
</template>

<style scoped>
.row-actions {
  display: flex;
  gap: 4px;
}

.row-actions button {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 7px;
  color: var(--a-muted);
}

.row-actions button:hover {
  background: var(--a-line);
  color: var(--text);
}

.row-actions button:focus-visible {
  outline-offset: -3px;
}

.row-actions button[aria-pressed="true"] {
  color: theme('colors.warn.DEFAULT');
}

.row-actions .row-actions__favorite[aria-pressed="true"] :deep(svg) {
  fill: currentColor;
}

@media (max-width: 767px) {
  .row-actions button {
    width: 44px;
    height: 44px;
  }
}
</style>
