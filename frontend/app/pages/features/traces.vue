<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import LostHeader from '~/components/features/traces/LostHeader.vue'
import RequestPlayhead from '~/components/features/traces/RequestPlayhead.vue'
import TracesHero from '~/components/features/traces/TracesHero.vue'
import TracesInCode from '~/components/features/traces/TracesInCode.vue'
import TracesShots from '~/components/features/traces/TracesShots.vue'
import { LARAVEL_SAMPLE, OTEL_ENV } from '~/components/features/traces/samples'
import type { SpanLog, Trace } from '~/components/features/traces/trace'
import { CHECKOUT } from '~/components/features/traces/trace-story'
import traceSet from '~/components/features/traces/traces.json'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12109. The page's own ideas: the list with the open trace, one
// request with a playhead, and the header that keeps a trace in one piece.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('traces', {
  title: 'OpenTelemetry and Sentry traces on your machine — Buggregator',
  description: 'Inspect OpenTelemetry and Sentry traces locally. Find slow requests and spans in waterfall, call graph, sequence and flame views.',
})

const { traces, logs } = traceSet as { traces: Trace[], logs: SpanLog[] }
const checkout = traces.find(t => t.name === CHECKOUT)!
const hasVideo = featureVideosFor('/features/traces').length > 0

const steps: FeatureStep[] = [
  {
    title: 'Point your SDK at it',
    text: 'Set the trace sample rate of the Sentry SDK to 1.0, or most traces are never sent.',
    code: [
      { id: 'otel', label: 'OpenTelemetry', lang: 'env', code: OTEL_ENV },
      { id: 'laravel', label: 'Laravel', lang: 'env', code: LARAVEL_SAMPLE },
    ],
  },
  { title: 'Open Traces', text: 'Sort by duration and open the first row.' },
]
</script>

<template>
  <FeaturePage page="traces" class="traces-page">
    <TracesHero :traces="traces" :logs="logs" />

    <FeatureSection
      title="A timeout is not a failed payment"
      lead="The same request, second by second. Coloured is work, hatched is waiting for someone else. Drag through it and compare what the customer reads with what the bank did."
    >
      <RequestPlayhead :trace="checkout" />
    </FeatureSection>

    <FeatureSection
      title="Lose one header, and one request becomes two"
      lead="Services share a trace because each passes its id on in an HTTP header. SDKs do it for you. A hand-written HTTP client or a queue often does not."
    >
      <LostHeader />
    </FeatureSection>

    <FeatureSection
      title="Both senders, one list"
      lead="Keep the SDK each service already has and give it the address of Buggregator."
    >
      <TracesInCode />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same request in Buggregator">
      <TracesShots />
      <div v-if="hasVideo" class="traces-page__video">
        <h3>Traces in one minute</h3>
        <FeatureVideoBlock feature="traces" />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Port 8000 takes the Sentry SDK and OpenTelemetry over HTTP. 4317 (gRPC) and 4318 (HTTP) are the standard OpenTelemetry ports."
      :ports="[8000, 4317, 4318]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/traces.html', label: 'Traces in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'requestTimeline', text: 'Queries, logs and mail of one request, and the N+1 query' },
        { feature: 'sentry', text: 'The exception behind the failed span' },
        { feature: 'logs', text: 'Every line of the same trace, from every source' },
        { feature: 'metrics', text: 'See the minute when requests became slow' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.traces-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.traces-page__video {
  max-width: 900px;
  margin: 56px auto 0;
}

.traces-page__video h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
