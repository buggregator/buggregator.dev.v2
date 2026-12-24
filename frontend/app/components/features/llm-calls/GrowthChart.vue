<script setup lang="ts">
import { growthBars, growthTotals, type GrowthCall } from '~/shared/lib/llm/growth'

// One bar a call: what is new in it on top of what is sent again. Bars after
// `count` are dim. `isCompact` is the drawing for a phone.
const props = defineProps<{ calls: GrowthCall[], count: number, isCompact?: boolean }>()

const box = props.isCompact
  ? { width: 360, height: 200, gap: 3, isCompact: true }
  : { width: 1180, height: 250, gap: 8, isCompact: false }
const { bars, barWidth } = growthBars(props.calls, box)
const label = computed(() =>
  `Tokens sent with each of ${props.count} calls: from ${props.calls[0]![0]} in the first to ${growthTotals(props.calls, props.count).once} in the last`)
</script>

<template>
  <svg class="growth-chart" :viewBox="`0 0 ${box.width} ${box.height}`" role="img" :aria-label="label">
    <g v-for="bar in bars" :key="bar.number" :class="{ 'growth-chart__later': bar.number > count }">
      <rect class="growth-chart__again" :x="bar.x" :y="bar.again.y" :width="barWidth" :height="bar.again.height" />
      <rect class="growth-chart__fresh" :x="bar.x" :y="bar.fresh.y" :width="barWidth" :height="bar.fresh.height" />
      <text v-if="bar.number === count" class="growth-chart__value" :x="bar.label.x" :y="bar.label.y" :text-anchor="bar.label.anchor">{{ bar.label.text }}</text>
      <text v-if="bar.hasNumber" :x="bar.x + barWidth / 2" :y="box.height - 3" text-anchor="middle">{{ bar.number }}</text>
    </g>
  </svg>
</template>

<style scoped>
.growth-chart {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.growth-chart text {
  font-family: "DM Sans", sans-serif;
  font-size: 12px;
  fill: theme('colors.on-dark.secondary');
}

.growth-chart .growth-chart__value {
  font-weight: 600;
  fill: var(--text);
}

.growth-chart__fresh { fill: var(--g-new); }
.growth-chart__again { fill: var(--g-old); }
.growth-chart__later { opacity: 0.22; }
</style>
