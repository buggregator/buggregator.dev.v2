<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import ErrorGroups from '~/components/features/sentry/ErrorGroups.vue'
import FourSignals from '~/components/features/sentry/FourSignals.vue'
import SentryHero from '~/components/features/sentry/SentryHero.vue'
import SentryInCode from '~/components/features/sentry/SentryInCode.vue'
import SentryShots from '~/components/features/sentry/SentryShots.vue'
import WrongLine from '~/components/features/sentry/WrongLine.vue'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12109. The page's own ideas: the shop whose payment fails, four
// signals of one request, the wrong line above the thrown one, the groups.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('sentry', {
  title: 'Local Sentry: Errors and User Feedback — Buggregator',
  description: 'Send Sentry SDK errors, breadcrumbs, feedback and traces to a local server. Keep your SDK and change its address.',
})

const hasVideo = featureVideosFor('/features/sentry').length > 0

const steps: FeatureStep[] = [
  {
    title: 'Change the DSN',
    text: 'The key before @ can be anything. PHP takes a project name instead of the 1.',
    code: { id: 'dsn', label: 'DSN', lang: 'env', code: 'SENTRY_DSN=http://sentry@127.0.0.1:8000/1' },
  },
  { title: 'Throw an error', text: 'It is on the screen before you switch windows. In Settings you can turn on a desktop notice.' },
]
</script>

<template>
  <FeaturePage page="sentry" class="sentry-page">
    <SentryHero />

    <FeatureSection title="The error says failed. The customer says paid" lead="Both tell the truth. Four signals of the same request, in the order they arrived.">
      <FourSignals />
    </FeatureSection>

    <FeatureSection
      title="Thrown on line 64, wrong on line 63"
      lead="A stack trace names the line that gave up. The code around it shows the mistake: a timeout is written down as a refusal."
    >
      <WrongLine />
    </FeatureSection>

    <FeatureSection
      class="sentry-page__groups"
      title="One number in the message turns 1 bug into 14"
      lead="Errors are grouped by their type and the first 100 characters of the message. Put the order number into a tag, and the list shows what you have to fix, not how often it broke."
    >
      <ErrorGroups />
    </FeatureSection>

    <FeatureSection title="Change one address" lead="No account and no new package. Your SDK sends the same data, to your own machine.">
      <SentryInCode />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same error in Buggregator">
      <SentryShots />
      <div v-if="hasVideo" class="sentry-page__video">
        <h3>Sentry in one minute</h3>
        <FeatureVideoBlock feature="sentry" />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Port 8000 takes the data of the SDK and shows the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/sentry.html', label: 'Sentry in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'The request around the error, across services' },
        { feature: 'logs', text: 'What every service wrote at that moment' },
        { feature: 'cron', text: 'Scheduled tasks that never started' },
        { feature: 'mcp', text: 'Your assistant reads the error and its trace' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.sentry-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.sentry-page__groups {
  --title-width: none;
}

.sentry-page__video {
  max-width: 900px;
  margin: 56px auto 0;
}

.sentry-page__video h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
