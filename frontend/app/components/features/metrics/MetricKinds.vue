<script setup lang="ts">
import MetricCard from '~/components/features/metrics/MetricCard.vue'
import { metricByName } from '~/data/metrics-demo'
import type { MetricSet } from '~/shared/lib/metrics/metric'

// Counter, gauge, distribution: how each is drawn and what that shows.
const props = defineProps<{ set: MetricSet }>()

const KINDS = [
  { title: 'Counter', text: 'Bars: how much was added in each step. Running totals are turned into steps for you.', metric: metricByName(props.set, 'orders.placed') },
  { title: 'Gauge', text: 'A line: the value right now. Here the memory of a process that grows until it restarts.', metric: metricByName(props.set, 'process.memory.usage') },
  { title: 'Distribution', text: 'Three lines: p50, p95, p99. Most requests are fast; p99 shows the ones that are not.', metric: metricByName(props.set, 'checkout.duration') },
]
</script>

<template>
  <div class="kinds">
    <article v-for="kind in KINDS" :key="kind.title">
      <h3>{{ kind.title }}</h3>
      <p>{{ kind.text }}</p>
      <MetricCard :metric="kind.metric" :set="set" />
    </article>
  </div>
</template>

<style scoped>
.kinds {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.kinds article {
  display: flex;
  flex-direction: column;
  padding: 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.kinds h3 {
  margin-bottom: 4px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.kinds p {
  flex: 1;
  margin-bottom: 16px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.kinds .metric-card {
  flex: none;
}

@media (max-width: 899px) {
  .kinds {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
