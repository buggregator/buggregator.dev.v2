<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// Three real screens of 2.23.0 with the source OpenTelemetry picked. A hidden
// screen is not loaded until it is chosen.
const SHOTS: Array<{ value: FeatureId, label: string, address: string, text: string, link: string }> = [
  { value: 'traces', label: 'Traces', address: 'traces', text: 'The path of each request through the services.', link: 'What you can do with a trace' },
  { value: 'logs', label: 'Logs', address: 'logs', text: 'The failed payment in six lines. Each links to its trace.', link: 'More about logs' },
  { value: 'metrics', label: 'Metrics', address: 'sentry/metrics', text: 'A chart for every metric, grouped by service.', link: 'More about metrics' },
]
const shown = ref(SHOTS[0]!.value)
</script>

<template>
  <div class="shots">
    <SegmentedButtons v-model="shown" :options="SHOTS" label="Screen" />
    <figure v-for="shot in SHOTS" :key="shot.value" :hidden="shown !== shot.value">
      <AppShot
        :wide="{ src: `/features/opentelemetry-${shot.value}.webp`, width: 1500, height: 938 }"
        :phone="{ src: `/features/opentelemetry-${shot.value}-390.webp`, width: 780, height: 1560 }"
        :alt="`${shot.label} of Buggregator 2.23.0, only OpenTelemetry`"
        :address="`127.0.0.1:8000/${shot.address}?source=otel`"
      />
      <figcaption>{{ shot.text }} <NuxtLink :to="FEATURE_PAGES[shot.value].to">{{ shot.link }}</NuxtLink></figcaption>
    </figure>
  </div>
</template>

<style scoped>
.shots figure {
  margin: 16px 0 0;
}

.shots figcaption {
  max-width: 52em;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.shots a {
  display: inline-block;
  padding: 4px 0;
  border-radius: 4px;
  text-decoration: underline;
  text-underline-offset: 3px;
  color: theme('colors.accent.DEFAULT');
}

.shots a:hover {
  color: theme('colors.accent.hover');
}

.shots a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 767px) {
  .shots a {
    padding: 10px 0;
  }
}
</style>
