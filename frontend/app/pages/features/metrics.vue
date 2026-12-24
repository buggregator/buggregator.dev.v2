<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import MetricKinds from '~/components/features/metrics/MetricKinds.vue'
import MetricSources from '~/components/features/metrics/MetricSources.vue'
import MetricSplit from '~/components/features/metrics/MetricSplit.vue'
import MetricsHero from '~/components/features/metrics/MetricsHero.vue'
import metricSet from '~/data/mocks/metrics-feature.json'
import { metricByName } from '~/data/metrics-demo'
import { featureVideosFor } from '~/data/feature-videos'
import type { MetricSet } from '~/shared/lib/metrics/metric'

// Design #12089. The page's own ideas: the wall of charts with a story, the
// kinds of charts, splitting one of them.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('metrics', {
  title: 'OpenTelemetry and Sentry Metrics — Buggregator',
  description: 'Send OpenTelemetry or Sentry metrics to a local server. View charts for counters, gauges and histograms, split by attribute.',
})

const set = metricSet as MetricSet
const hasVideo = featureVideosFor('/features/metrics').length > 0

const opened = ref('queue.jobs.waiting')
const openedMetric = computed(() => metricByName(set, opened.value))
const split = ref<HTMLElement | null>(null)

// A chart of the wall opens in «Split»: the page goes there, the focus too.
function open(name: string) {
  opened.value = name
  split.value?.focus({ preventScroll: true })
  split.value?.scrollIntoView()
}

const steps: FeatureStep[] = [
  {
    title: 'Point your SDK at it',
    text: 'Three variables, any language.',
    code: {
      id: 'env',
      label: 'Environment',
      lang: 'env',
      code: `OTEL_SERVICE_NAME=checkout
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`,
    },
  },
  { title: 'Open Sentry › Metrics', text: 'The charts are there after the first export.' },
]
</script>

<template>
  <FeaturePage page="metrics" class="metrics-page">
    <MetricsHero :set="set" @open="open" />

    <FeatureSection title="The chart fits the metric" lead="Your app says what it measures. Buggregator draws it the way it reads best.">
      <MetricKinds :set="set" />
    </FeatureSection>

    <FeatureSection
      title="Split a chart, and see which queue is stuck"
      lead="Open a chart and split it by any attribute your app sends: the queue, the route, the payment method. Then pick a moment to see its values and traces."
    >
      <div id="split" ref="split" class="metrics-page__split" tabindex="-1" role="group" aria-label="The opened chart">
        <MetricSplit :metric="openedMetric" :set="set" />
      </div>
      <AppShot
        id="screen"
        :wide="{ src: '/features/metrics-panel.webp', width: 1500, height: 938 }"
        :phone="{ src: '/features/metrics-panel-390.webp', width: 780, height: 1560 }"
        alt="A metric opened in Buggregator: a large chart with percentiles, split by payment method, and the values below"
        address="127.0.0.1:8000/sentry/metrics"
      />
    </FeatureSection>

    <FeatureSection
      title="OpenTelemetry and Sentry, side by side"
      lead="A Go gateway with OpenTelemetry and a PHP storefront with the Sentry SDK land on the same wall."
    >
      <MetricSources />
    </FeatureSection>

    <FeatureSection v-if="hasVideo" tone="blue" title="Metrics in one minute">
      <FeatureVideoBlock feature="metrics" />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Ports 4317 (gRPC) and 4318 (HTTP) are the standard OpenTelemetry ones and are open by default."
      :ports="[8000, 4317, 4318]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/opentelemetry.html', label: 'OpenTelemetry in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'The slow request behind a point on the chart' },
        { feature: 'logs', text: 'Every line of that minute, from every source' },
        { feature: 'profiler', text: 'Which function burns the time' },
        { feature: 'mcp', text: 'Your assistant reads the same data' },
      ]"
    />
  </FeaturePage>
</template>

<!-- Not an import in the script: that one is missing from the server's HTML. -->
<style src="~/components/features/metrics/metrics.css"></style>

<style scoped>
.metrics-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.metrics-page__split {
  margin-bottom: 32px;
  scroll-margin-top: 88px;
}

.metrics-page__split:focus {
  outline: none;
}
</style>
