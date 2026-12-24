<script setup lang="ts">
import MetricChart from '~/components/features/metrics/MetricChart.vue'
import MetricLegend from '~/components/features/metrics/MetricLegend.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { buildChart } from '~/shared/lib/metrics/chart'
import { chartText } from '~/shared/lib/metrics/chart-text'
import type { Metric, MetricSet } from '~/shared/lib/metrics/metric'

// One metric, large: all together or split by its attribute. The wide and
// the narrow drawing are both in the HTML, CSS shows one: nothing moves.
const props = defineProps<{ metric: Metric, set: MetricSet }>()

const SIZES = [
  { id: 'wide', width: 1100, height: 300, labelEvery: 3 },
  { id: 'narrow', width: 360, height: 220, labelEvery: 7 },
]

const isSplit = ref(true)
// Another metric opens split.
watch(() => props.metric, () => { isSplit.value = true })

const options = computed(() => [{ value: false, label: 'All together' }, { value: true, label: props.metric.by ?? '' }])
const charts = computed(() => SIZES.map(size => ({ ...size, chart: buildChart(props.metric, props.set, { ...size, split: isSplit.value }) })))
const legend = computed(() => charts.value[0]!.chart.legend)
const text = computed(() => chartText(props.metric, props.set, isSplit.value))
const isP95 = computed(() => isSplit.value && props.metric.type === 'distribution' && !!props.metric.split)
</script>

<template>
  <div class="split">
    <div class="split__top">
      <code>{{ metric.name }}</code>
      <SegmentedButtons v-if="metric.by" v-model="isSplit" :options="options" label="Split by" />
    </div>
    <div v-for="size in charts" :key="size.id" :class="`split__${size.id}`">
      <MetricChart :chart="size.chart" :width="size.width" :height="size.height" :label="text" />
    </div>
    <MetricLegend class="split__legend" :items="legend" :is-line="metric.type !== 'counter'">
      <span v-if="!legend.length">one line</span>
      <span v-if="isP95" class="split__note">p95 of each</span>
    </MetricLegend>
  </div>
</template>

<style scoped>
.split {
  --m-stroke: 2.2;

  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.split__top {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  min-height: 38px;
  margin-bottom: 14px;
}

.split__top code {
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  font-variant-ligatures: none;
  overflow-wrap: anywhere;
}

.split__narrow {
  display: none;
}

.split__legend {
  margin-top: 10px;
  font-size: 14px;
}

.split__note {
  color: var(--text-3);
}

@media (max-width: 699px) {
  .split {
    padding: 16px;
  }

  .split__wide {
    display: none;
  }

  .split__narrow {
    display: block;
  }
}
</style>
