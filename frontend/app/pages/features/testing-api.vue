<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import CursorDemo from '~/components/features/testing/CursorDemo.vue'
import ErrorSources from '~/components/features/testing/ErrorSources.vue'
import SleepRace from '~/components/features/testing/SleepRace.vue'
import TestingHero from '~/components/features/testing/TestingHero.vue'
import TestLanguages from '~/components/features/testing/TestLanguages.vue'
import { CLIENT_DOWNLOADS, TEST_ENVIRONMENT } from '~/data/testing-code'

// Design #12110. The page's own ideas: a green page over a failed job and the
// one line that finds it, sleep() against a waiting call, the cursor.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('testing', {
  title: 'Testing API: wait for SMS, mail and webhooks in E2E tests — Buggregator',
  description: 'Your end-to-end test waits for the SMS, the mail or the webhook, then checks that no job failed behind the page. Playwright, PHPUnit, Go or plain curl. Free and open source.',
})

const steps: FeatureStep[] = [
  {
    title: 'Point the test environment at it',
    text: 'Your variables have other names. What matters is where they lead.',
    code: { id: 'env', label: 'Environment', lang: 'env', code: TEST_ENVIRONMENT },
  },
  {
    title: 'Take the client',
    text: 'It comes from the server’s repository, at the tag of your version. There is no npm or Packagist package.',
    code: CLIENT_DOWNLOADS,
  },
]
</script>

<template>
  <div>
    <TestingHero />

    <FeatureSection
      title="sleep(5) is too long today and too short tomorrow"
      lead="A waiting call stays open until the event is there and answers at once. It gives up after 15 seconds, or after as many as you say, up to 60."
      tone="mid"
    >
      <SleepRace />
    </FeatureSection>

    <FeatureSection
      title="Forget the cursor, and the test types an old code"
      lead="An event that is already stored answers at once. So a test first asks Buggregator for the time, and later wants only what came after it."
    >
      <CursorDemo />
    </FeatureSection>

    <FeatureSection
      title="In your tests: TypeScript, PHP, Go or plain curl"
      lead="The clients are small and have no dependencies. Here they catch the same failed job."
      tone="mid"
    >
      <TestLanguages />
    </FeatureSection>

    <FeatureSection
      title="You say what counts as an error"
      lead="What your test asked for is never an error: a 500 from your own mock rule does not fail it."
    >
      <ErrorSources />
    </FeatureSection>

    <FeatureSection title="Every step of the test is in the feed" tone="mid" :width="1100">
      <FeatureVideoBlock feature="testing">
        <AppShot
          :wide="{ src: '/features/testing-feed.webp', width: 1400, height: 875 }"
          :phone="{ src: '/features/testing-feed-390.webp', width: 780, height: 1560 }"
          alt="The feed of Buggregator 2.23.0 after the test: the ReceiptFailed error of the job, the order.paid webhook and the SMS with the code"
          address="127.0.0.1:8000"
        />
      </FeatureVideoBlock>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Next to your app, or as a service of your CI job."
      :ports="[8000, 1025]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/guides/testing.html', label: 'End-to-end testing in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'sms', text: 'See the text on a phone, and its code' },
        { feature: 'email', text: 'Links and codes of a mail' },
        { feature: 'mock', text: 'Answers of an API that is not ready' },
        { feature: 'mcp', text: 'Let an assistant write and run the check' },
      ]"
    />
  </div>
</template>
