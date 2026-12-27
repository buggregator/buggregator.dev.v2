<script setup lang="ts">
import type { Drawing } from './collector'
import type { Signal } from './otlp-path'

// Services, the Collector and its two receivers. A signal the copy does not
// carry stays as a pale line.
defineProps<{ drawing: Drawing, copied: Signal[] }>()

const box = ref<HTMLElement | null>(null)
const isOnScreen = useOnScreen(box)
</script>

<template>
  <svg ref="box" class="drawing" :class="{ 'is-away': !isOnScreen }" :viewBox="drawing.viewBox" role="img" aria-label="Services send to the Collector. The Collector sends to your backend and a copy to Buggregator.">
    <g v-for="box in drawing.boxes" :key="box.title">
      <rect :class="{ 'is-ours': box.isOurs }" :x="box.x" :y="box.y" :width="box.width" :height="box.height" rx="12" />
      <text :x="box.x + 16" :y="box.y + 28">{{ box.title }}</text>
      <text v-for="(line, i) in box.lines" :key="i" class="drawing__small" :x="box.x + 16" :y="box.y + 51 + i * 21">{{ line }}</text>
    </g>
    <path
      v-for="line in drawing.lines"
      :key="line.d"
      :d="line.d"
      :class="[`is-${line.signal}`, { 'is-off': line.isCopy && !copied.includes(line.signal) }]"
    />
  </svg>
</template>

<style scoped>
.drawing {
  width: 100%;
  height: auto;
}

.drawing rect {
  fill: theme('colors.landing-surface');
  stroke: theme('colors.landing-border-hover');
}

.drawing .is-ours {
  fill: #10201a;
  stroke: theme('colors.ok.DEFAULT');
  stroke-width: 1.5;
}

.drawing text {
  font-size: 13px;
  font-weight: 500;
  fill: var(--text);
}

.drawing .drawing__small {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 400;
  fill: var(--text-3);
}

.drawing path {
  fill: none;
  stroke-width: 2;
  stroke-dasharray: 5 7;
  animation: flow 1.1s linear 10;
}

.is-traces { stroke: var(--blue-400); }
.is-logs { stroke: #22d3ee; }
.is-metrics { stroke: #a78bfa; }

.drawing .is-off {
  opacity: 0.18;
  animation: none;
}

@keyframes flow {
  to {
    stroke-dashoffset: -24;
  }
}

@media (prefers-reduced-motion: reduce) {
  .drawing path {
    animation: none;
  }
}
</style>
