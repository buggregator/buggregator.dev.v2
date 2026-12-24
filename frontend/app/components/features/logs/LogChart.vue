<script setup lang="ts">
import type { MinuteBar } from './log-stream'

// Lines per minute, errors in red at the foot of each bar.
const props = defineProps<{ bars: MinuteBar[] }>()

const WIDTH = 1200
const HEIGHT = 62
const TALLEST = 58
const GAP = 3

const width = computed(() => WIDTH / props.bars.length)
const drawn = computed(() => {
  const most = Math.max(1, ...props.bars.map(bar => bar.total))
  const heightOf = (count: number) => count / most * TALLEST
  return props.bars.map((bar, i) => ({ ...bar, x: i * width.value, height: heightOf(bar.total), errorHeight: heightOf(bar.errors) }))
})

const first = computed(() => props.bars[0]!.minute)
const last = computed(() => props.bars.at(-1)!.minute)
const words = computed(() => {
  const sum = (key: 'total' | 'errors') => props.bars.reduce((all, bar) => all + bar[key], 0)
  return `Lines per minute from ${first.value} to ${last.value}: ${sum('total')} lines, ${sum('errors')} errors`
})
</script>

<template>
  <div class="log-chart">
    <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" preserveAspectRatio="none" role="img" :aria-label="words">
      <g v-for="bar in drawn" :key="bar.minute">
        <title>{{ bar.minute }}: {{ bar.total }} lines, {{ bar.errors }} errors</title>
        <rect :x="bar.x" y="0" :width="width" :height="HEIGHT" fill="transparent" />
        <rect :x="bar.x + GAP" :y="HEIGHT - bar.height" :width="width - GAP * 2" :height="bar.height - bar.errorHeight" fill="var(--line-strong)" />
        <rect :x="bar.x + GAP" :y="HEIGHT - bar.errorHeight" :width="width - GAP * 2" :height="bar.errorHeight" fill="var(--err)" />
      </g>
    </svg>
    <p aria-hidden="true"><span>{{ first }}</span><span>lines per minute, errors in red</span><span>{{ last }}</span></p>
  </div>
</template>

<style scoped>
.log-chart {
  padding: 12px 16px 6px;
  border-bottom: 1px solid var(--line);
}

.log-chart svg {
  display: block;
  width: 100%;
  height: 62px;
}

.log-chart p {
  display: flex;
  justify-content: space-between;
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-3);
}
</style>
