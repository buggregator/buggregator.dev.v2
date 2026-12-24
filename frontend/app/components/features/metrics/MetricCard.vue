<script setup lang="ts">
import MetricChart from '~/components/features/metrics/MetricChart.vue'
import MetricLegend from '~/components/features/metrics/MetricLegend.vue'
import { buildChart } from '~/shared/lib/metrics/chart'
import { latestValue, TYPE_NAMES, type Metric, type MetricSet } from '~/shared/lib/metrics/metric'

// A chart of the wall as the app draws it: name, service, the last value.
// `isButton`: a click opens it in the «Split» section.
const props = defineProps<{
  metric: Metric
  set: MetricSet
  isButton?: boolean
  isMarked?: boolean
  band?: [number, number] | null
}>()

const WIDTH = 260
const HEIGHT = 96

// A distribution keeps its percentiles on the wall, the others their split.
const chart = computed(() => buildChart(props.metric, props.set, {
  width: WIDTH, height: HEIGHT, labelEvery: 7, split: props.metric.type !== 'distribution', band: props.band,
}))
const latest = computed(() => latestValue(props.metric, props.set.stepMinutes))
const name = computed(() => `${props.metric.name}, ${TYPE_NAMES[props.metric.type]}, service ${props.metric.service}: ${latest.value.value} ${latest.value.note}`)
</script>

<template>
  <component
    :is="isButton ? 'button' : 'div'"
    :type="isButton ? 'button' : undefined"
    :role="isButton ? undefined : 'img'"
    class="metric-card"
    :class="{ 'metric-card--button': isButton, 'metric-card--marked': isMarked }"
    :aria-label="name"
  >
    <span class="metric-card__head"><span class="metric-card__name">{{ metric.name }}</span><span class="metric-card__service">{{ metric.service }}</span></span>
    <span class="metric-card__value">{{ latest.value }}<small>{{ latest.note }}</small></span>
    <MetricChart :chart="chart" :width="WIDTH" :height="HEIGHT" />
    <MetricLegend :items="chart.legend" :is-line="metric.type !== 'counter'" />
  </component>
</template>

<style scoped>
.metric-card {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 12px 14px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface-2);
  text-align: left;
}

.metric-card--button {
  transition: border-color 150ms ease, opacity 200ms ease;
}

.metric-card--button:hover {
  border-color: var(--line-strong);
  background: var(--surface-2);
}

.metric-card--button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.metric-card--marked {
  border-color: theme('colors.accent.DEFAULT');
  box-shadow: 0 0 0 1px theme('colors.accent.DEFAULT');
}

.metric-card__head {
  display: flex;
  gap: 8px;
  justify-content: space-between;
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--text);
}

.metric-card__name {
  overflow: hidden;
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
  font-variant-ligatures: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.metric-card__service {
  font-size: 12px;
  white-space: nowrap;
  color: var(--text-3);
}

.metric-card__value {
  display: block;
  margin: 4px 0;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.6;
  font-variant-numeric: tabular-nums;
}

.metric-card__value small {
  margin-left: 5px;
  font-size: 12px;
  font-weight: 400;
  color: var(--text-3);
}
</style>
