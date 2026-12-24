<script setup lang="ts">
import { CHART, chartPoints, chartX, chartY, formatCount, LIMIT_MB, LOAD_WAYS, ORDER_COUNTS, type LoadWay, type RunSet } from './runs'

// Memory peaks of all 12 runs: three lines, the chosen way in front.
const props = defineProps<{ exports: RunSet['exports'], way: LoadWay, countIndex: number }>()

// Where the name of a line stands, in orders and MB.
const NAME_AT: Record<LoadWay, { x: number, mb: number }> = {
  get: { x: 225, mb: 98 },
  chunk: { x: 318, mb: 41 },
  cursor: { x: 318, mb: 9 },
}

const lines = LOAD_WAYS.map(({ value, label, color }) => {
  const points = chartPoints(props.exports[value])
  return { way: value, label, color, points, path: `M${points.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`, nameX: NAME_AT[value].x, nameY: chartY(NAME_AT[value].mb) }
})
const chosenLine = computed(() => lines.find(l => l.way === props.way)!)
const guideX = computed(() => chartX(ORDER_COUNTS[props.countIndex]!))
</script>

<template>
  <svg
    class="memory-chart"
    :viewBox="`0 0 ${CHART.width} ${CHART.height}`"
    role="img"
    aria-label="Memory peak: get() grows from 29 to 125 MB and hits the limit of 128 MB, chunkById() stays at 29 MB, cursor() at 26 MB"
  >
    <g v-for="mb in [0, 64]" :key="mb">
      <path :d="`M${CHART.left} ${chartY(mb)}H${CHART.right}`" stroke="var(--line)" />
      <text x="36" :y="chartY(mb) + 4" text-anchor="end">{{ mb }}</text>
    </g>
    <path :d="`M${CHART.left} ${chartY(LIMIT_MB)}H${CHART.right}`" stroke="var(--err)" stroke-dasharray="5 4" />
    <text x="36" :y="chartY(LIMIT_MB) + 4" text-anchor="end">{{ LIMIT_MB }}</text>
    <text x="50" :y="chartY(LIMIT_MB) - 6">memory_limit, MB</text>
    <text v-for="n in ORDER_COUNTS.slice(1)" :key="n" :x="chartX(n)" y="170" :text-anchor="n === 50000 ? 'end' : 'middle'">{{ formatCount(n) }}</text>

    <path :d="`M${guideX} ${chartY(134)}V${CHART.bottom}`" stroke="var(--text-3)" stroke-dasharray="2 3" />
    <path v-for="line in lines" :key="line.way" :d="line.path" fill="none" :stroke="line.color" :stroke-width="line.way === way ? 3 : 1.5" :opacity="line.way === way ? 1 : 0.55" />
    <circle v-for="(p, i) in chosenLine.points" :key="i" :cx="p.x" :cy="p.y" :r="i === countIndex ? 6 : 3" :fill="chosenLine.color" />
    <text v-for="line in lines" :key="line.way" :x="line.nameX" :y="line.nameY" :class="{ 'memory-chart__chosen': line.way === way }">{{ line.label }}</text>
  </svg>
</template>

<style scoped>
.memory-chart {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.memory-chart text {
  font-family: "DM Sans", sans-serif;
  font-size: 12px;
  fill: var(--text-3);
}

.memory-chart .memory-chart__chosen {
  font-weight: 600;
  fill: var(--text);
}

@media (max-width: 599px) {
  .memory-chart text {
    font-size: 15px;
  }
}
</style>
