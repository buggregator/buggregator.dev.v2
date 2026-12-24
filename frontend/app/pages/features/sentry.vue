<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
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
  title: 'Local Sentry for development: errors, code, user feedback — Buggregator',
  description: 'Keep your Sentry SDK and change one address: errors with their code, breadcrumbs, user feedback and trace on a local server, for PHP, Laravel, JavaScript, Python and Go. Free and open source.',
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
  <div class="sentry-page">
    <SentryHero />

    <FeatureSection title="The error says failed. The customer says paid" lead="Both tell the truth. Four signals of the same request, in the order they arrived.">
      <FourSignals />
    </FeatureSection>

    <FeatureSection
      title="Thrown on line 64, wrong on line 63"
      lead="A stack trace names the line that gave up. The code around it shows the mistake: a timeout is written down as a refusal."
      tone="mid"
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

    <FeatureSection title="Change one address" lead="No account and no new package. Your SDK sends the same data, to your own machine." tone="mid">
      <SentryInCode />
    </FeatureSection>

    <FeatureSection id="in-the-app" title="The same error in Buggregator">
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
        { feature: 'requestTimeline', text: 'The request around the error, with everything it did' },
        { feature: 'logs', text: 'What every service wrote at that moment' },
        { feature: 'cron', text: 'Scheduled tasks that never started' },
        { feature: 'mcp', text: 'Your assistant reads the error and its trace' },
      ]"
    />
  </div>
</template>

<style scoped>
.sentry-page {
  font-family: "DM Sans", sans-serif;
  color: #fff;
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
