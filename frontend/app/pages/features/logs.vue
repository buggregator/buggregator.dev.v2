<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import LogLevels from '~/components/features/logs/LogLevels.vue'
import LogTerminals from '~/components/features/logs/LogTerminals.vue'
import LogsHero from '~/components/features/logs/LogsHero.vue'
import LogsInCode from '~/components/features/logs/LogsInCode.vue'
import LogsShots from '~/components/features/logs/LogsShots.vue'
import type { LogLine } from '~/components/features/logs/log-stream'
import logSet from '~/components/features/logs/logs.json'
import { MONOLOG, OTEL, SENTRY } from '~/components/features/logs/samples'
import { terminalLines } from '~/components/features/logs/terminals'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12109. The page's own ideas: the stream with a search that works,
// three terminals against one stream, 38 levels that become 6.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('logs', {
  title: 'Log viewer for local development: Monolog, Sentry, OpenTelemetry — Buggregator',
  description: 'Logs of every service in one live stream: Monolog, Laravel, Symfony, Sentry SDKs and OpenTelemetry. Search messages and data, filter by level, open all lines of one request. No logging stack. Free and open source.',
})

const PAYMENT_TRACE = '7c1e4b9a2f6d4e0c8a35b1d2f0e79a64'
const lines = logSet as LogLine[]
const payment = terminalLines(lines, PAYMENT_TRACE)
const hasVideo = featureVideosFor('/features/logs').length > 0

const steps: FeatureStep[] = [
  { title: 'Point your logger at it', text: 'Any of the three, or all of them.', code: [MONOLOG, SENTRY, OTEL] },
  { title: 'Open Logs', text: 'The last hour is there, newest first.' },
]
</script>

<template>
  <div class="logs-page">
    <LogsHero :lines="lines" />

    <FeatureSection title="Three terminals hide the order of things" lead="Seven lines about one payment, as the services print them." tone="mid">
      <LogTerminals :lines="payment" />
    </FeatureSection>

    <FeatureSection
      title="38 levels come in, 6 come out"
      lead="Monolog names eight levels, OpenTelemetry numbers 24, Sentry has six. One click on “Error” finds the errors of all three. A Monolog line also keeps its own level name."
    >
      <LogLevels />
    </FeatureSection>

    <FeatureSection title="Send from any of them, ask from anywhere" lead="Your services keep their loggers. A script or an assistant reads the same stream." tone="mid">
      <LogsInCode />
    </FeatureSection>

    <FeatureSection title="The same stream in Buggregator">
      <LogsShots />
      <div v-if="hasVideo" class="logs-page__video">
        <h3>Logs in one minute</h3>
        <FeatureVideoBlock feature="logs" />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Monolog sends to port 9913, Sentry to 8000, OpenTelemetry to 4317 or 4318."
      :ports="[8000, 9913, 4317, 4318]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/logs.html', label: 'Logs in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'The request behind a line' },
        { feature: 'requestTimeline', text: 'The line next to the queries around it' },
        { feature: 'sentry', text: 'The error with its code' },
        { feature: 'metrics', text: 'The same minutes as charts' },
      ]"
    />
  </div>
</template>

<style scoped>
.logs-page {
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.logs-page__video {
  max-width: 900px;
  margin: 56px auto 0;
}

.logs-page__video h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
