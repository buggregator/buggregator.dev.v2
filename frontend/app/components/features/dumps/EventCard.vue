<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { DUMPS_ICONS } from './dumps-icons'

// A card of the feed, as the app draws it.
defineProps<{
  source: 'dump' | 'ray'
  // What was dumped or which call of ray() it is.
  kind?: string
  file?: string
  line?: number
  isHot?: boolean
}>()
</script>

<template>
  <div class="event-card" :class="{ 'event-card--hot': isHot }">
    <div class="event-card__head">
      <span v-if="source === 'dump'" class="event-card__source event-card__source--dump">Var dump</span>
      <span v-else class="event-card__source"><FeatureIcon :svg="DUMPS_ICONS.bolt" />Ray dump</span>
      <span v-if="kind" class="event-card__kind">{{ kind }}</span>
    </div>
    <slot />
    <div v-if="file" class="event-card__place"><span>{{ file }}</span><span>line {{ line }}</span></div>
  </div>
</template>

<style scoped>
.event-card {
  min-width: 0;
  padding: 12px;
  border: 1px solid #374151;
  border-radius: 10px;
  background: #1a2331;
}

.event-card--hot {
  border-color: theme('colors.warn.DEFAULT');
}

.event-card__head {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 10px;
  font-size: 12px;
}

.event-card__source {
  --icon-size: 13px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(34, 211, 238, 0.14);
  font-weight: 600;
  color: #67e8f9;
}

.event-card__source--dump {
  background: rgba(96, 165, 250, 0.16);
  color: #93c5fd;
}

.event-card__kind,
.event-card__place span {
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
}

.event-card__kind {
  padding: 2px 7px;
  background: #374151;
  color: #c3cad5;
}

.event-card__place {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.event-card__place span {
  padding: 1px 7px;
  background: #2b3646;
  font-size: 11.5px;
  line-height: 18px;
  color: #d1d5db;
}
</style>
