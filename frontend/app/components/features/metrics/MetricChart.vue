<script setup lang="ts">
import type { Chart } from '~/shared/lib/metrics/chart'

// One chart as SVG. `label` says it in words (chartText); without it the
// numbers are said by the card around it.
defineProps<{ chart: Chart, width: number, height: number, label?: string }>()
</script>

<template>
  <svg class="metric-chart" :viewBox="`0 0 ${width} ${height}`" :width="width" :height="height" :role="label ? 'img' : undefined" :aria-label="label" :aria-hidden="label ? undefined : true">
    <g v-for="line in chart.grid" :key="line.y">
      <path class="metric-chart__grid" :d="`M${chart.plot.left} ${line.y}H${chart.plot.right}`" />
      <text :x="chart.plot.left - 5" :y="line.y + 3" text-anchor="end">{{ line.label }}</text>
    </g>
    <text v-for="tick in chart.ticks" :key="tick.x" :x="tick.x" :y="height - 3" text-anchor="middle">{{ tick.label }}</text>
    <rect v-if="chart.band" class="metric-chart__band" :x="chart.band.x" :y="chart.plot.top" :width="chart.band.width" :height="chart.plot.height" />
    <rect v-for="(bar, i) in chart.bars" :key="`b${i}`" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" :style="{ fill: bar.color }" />
    <path v-for="(line, i) in chart.lines" :key="`l${i}`" class="metric-chart__line" :d="line.d" :style="{ stroke: line.color }" />
  </svg>
</template>

<style scoped>
.metric-chart {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.metric-chart text {
  font-size: 10px;
  fill: var(--text-3);
}

.metric-chart__grid { stroke: var(--line); }
.metric-chart__band { fill: var(--accent); fill-opacity: 0.16; }

.metric-chart__line {
  fill: none;
  stroke-width: var(--m-stroke, 1.7);
  stroke-linejoin: round;
}
</style>
