<script setup lang="ts">
import { ticksOf } from './runs'

// Five marks of time above a run, as the app draws them.
defineProps<{ ms: number }>()
</script>

<template>
  <div class="time-axis" aria-hidden="true">
    <span v-for="(tick, i) in ticksOf(ms)" :key="i">{{ tick }} ms</span>
  </div>
</template>

<style scoped>
.time-axis {
  display: flex;
  height: 26px;
  border-bottom: 1px solid #374151;
  background: #0f1623;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 26px;
  color: #aab2bf;
}

.time-axis span {
  flex: 1;
  padding-left: 7px;
  overflow: hidden;
  border-left: 1px solid #374151;
  white-space: nowrap;
}

.time-axis span:first-child {
  border-left: 0;
}

@media (max-width: 599px) {
  .time-axis span:nth-child(even) {
    display: none;
  }
}
</style>
