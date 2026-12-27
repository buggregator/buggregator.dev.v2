<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import VideoTipLinks from '~/components/features/page/VideoTipLinks.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import CollectorCopy from '~/components/features/opentelemetry/CollectorCopy.vue'
import NotTaken from '~/components/features/opentelemetry/NotTaken.vue'
import OtelHero from '~/components/features/opentelemetry/OtelHero.vue'
import OtelInCode from '~/components/features/opentelemetry/OtelInCode.vue'
import OtelShots from '~/components/features/opentelemetry/OtelShots.vue'
import PathRules from '~/components/features/opentelemetry/PathRules.vue'
import ServiceName from '~/components/features/opentelemetry/ServiceName.vue'
import { SET_ADDRESS } from '~/components/features/opentelemetry/samples'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12159. The page's own ideas: a table of real runs for protocol, port
// and scheme, who writes the path of the address, one more exporter in a
// Collector.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('opentelemetry', {
  title: 'OpenTelemetry Traces, Logs and Metrics — Buggregator',
  description: 'Send OpenTelemetry traces, logs and metrics to your machine using an SDK or Collector over gRPC or HTTP.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const hasVideo = featureVideosFor('/features/opentelemetry').length > 0

const steps: FeatureStep[] = [
  {
    title: 'Set the address',
    text: 'Protocol and port go together: gRPC with 4317, HTTP with 4318 or 8000. Before 2.23.0 there is only 8000, for traces and logs.',
    code: SET_ADDRESS,
  },
  { title: 'Send one request', text: 'Open Traces and pick the source OTel.' },
]
</script>

<template>
  <FeaturePage page="opentelemetry" class="otel-page">
    <OtelHero />

    <FeatureSection title="Who writes the path, you or the SDK?">
      <template #lead>The general variable gets <code>/v1/traces</code> added by the SDK. The variable of one signal is used exactly as you wrote it.</template>
      <PathRules />
    </FeatureSection>

    <FeatureSection
      title="A Collector sends a copy"
      lead="It already takes the data of all your services. Give it one more exporter: your backend keeps getting everything, and you see the same data on your machine."
    >
      <CollectorCopy />
    </FeatureSection>

    <FeatureSection title="Give each service a name" lead="It is the one setting that shows on every screen.">
      <ServiceName />
    </FeatureSection>

    <FeatureSection title="What it does not take" lead="The answers are copied from Buggregator 2.23.0, the Collector and the Java agent.">
      <NotTaken />
    </FeatureSection>

    <FeatureSection title="No line of code to change" lead="The SDKs wrap the app from outside: HTTP, databases and the logger report by themselves.">
      <OtelInCode />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="Three screens, one filter: OpenTelemetry">
      <OtelShots />
      <div v-if="hasVideo" class="otel-page__video">
        <h3>OpenTelemetry in one minute</h3>
        <FeatureVideoBlock feature="opentelemetry" />
      </div>
      <VideoTipLinks v-else feature="opentelemetry" />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="4317 and 4318 are the standard OpenTelemetry ports. If a Collector or Jaeger already holds one, leave its -p out and send to 8000 over HTTP."
      :ports="[8000, 4317, 4318]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/opentelemetry.html', label: 'OpenTelemetry in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'Find the slow request, then the slow span' },
        { feature: 'logs', text: 'OpenTelemetry, Monolog and Sentry in one stream' },
        { feature: 'metrics', text: 'A chart for every counter, gauge and histogram' },
        { feature: 'llm', text: 'Spans with gen_ai attributes become chats with tokens and cost' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.otel-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.otel-page__video {
  max-width: 900px;
  margin: 56px auto 0;
}

.otel-page__video h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
