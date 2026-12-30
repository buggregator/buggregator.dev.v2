<script setup lang="ts">
import CloseMisses from '~/components/features/mock-server/CloseMisses.vue'
import MockForward from '~/components/features/mock-server/MockForward.vue'
import MockHero from '~/components/features/mock-server/MockHero.vue'
import MockInCode from '~/components/features/mock-server/MockInCode.vue'
import MockOpenApi from '~/components/features/mock-server/MockOpenApi.vue'
import MockServices from '~/components/features/mock-server/MockServices.vue'
import MockTemplate from '~/components/features/mock-server/MockTemplate.vue'
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import VideoTipLinks from '~/components/features/page/VideoTipLinks.vue'

// Design #12111. The page's own idea is a call that falls through the rules
// until one answers.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('mock', {
  title: 'Mock Server: Fake API Responses Locally — Buggregator',
  description: 'A local mock server for any API. Mock Stripe, OpenAI or PayPal in one press, match on headers, JSON and form fields, and keep the rules in a file for CI.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const steps: FeatureStep[] = [
  {
    title: 'Make a rule',
    text: 'On the Mock server page, or with one call:',
    code: {
      id: 'rule',
      label: 'Rule',
      code: `$ curl -X POST http://127.0.0.1:8000/api/mocks \\
  -H 'Content-Type: application/json' \\
  -d '{"method": "POST", "path": "/orders", "status": 201, "body": "{\\"id\\": 7}"}'`,
    },
  },
  {
    title: 'Call it',
    text: 'Write /mock in front of the path. The rule itself is written without it.',
    code: { id: 'call', label: 'Call', code: '$ curl -X POST http://127.0.0.1:8000/mock/orders\n{"id": 7}' },
  },
]
</script>

<template>
  <FeaturePage page="mock" class="mock-page">
    <MockHero />

    <FeatureSection
      title="Your app calls Stripe? One press, and a mock answers"
      lead="Stripe, OpenAI, PayPal, Twilio, SendGrid, Resend, GitHub, Adyen and Discord are ready. Press the name, and the methods apps usually call answer at once. Tick more, or take some off. You need no key, and no call costs money."
    >
      <MockServices />
    </FeatureSection>

    <FeatureSection
      title="You have the OpenAPI file? Then you have the rules"
      lead="The delivery API of the shop is on no list, it is only a file. One import, and it answers: one rule for each operation. Import the file again after a change, and its rules are replaced."
    >
      <MockOpenApi />
    </FeatureSection>

    <FeatureSection
      title="An answer that knows the question"
      lead="A rule can be a template. It copies the id, repeats as many items as were asked for, and makes up names, cities and prices. With a seed they are the same on every run, so a test can check them."
    >
      <MockTemplate />
    </FeatureSection>

    <FeatureSection
      title="Nothing answered? You see which rule was close"
      lead="A call without a rule gets a 404, and Buggregator keeps it. Next to it stand the rules that have the same path and missed by one thing. One click makes a new rule from the call."
    >
      <CloseMisses />
    </FeatureSection>

    <FeatureSection title="Fake one call, and let the others through">
      <template #lead>
        The refund has to fail in your test, the rest should be real. A last rule with <code>proxy_to</code> sends everything else on to the API and brings its answer back.
      </template>
      <MockForward />
    </FeatureSection>

    <FeatureSection
      title="In your code, and in CI"
      lead="Your app gets another address, nothing else. The rules live on the screen, in a file or come from a script."
    >
      <MockInCode />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="Rules on the left, every call on the right">
      <div class="mock-screens">
        <VideoTipLinks feature="mock" />
        <div>
          <h3>Each rule counts its calls. A call without a rule is marked</h3>
          <AppShot
            :wide="{ src: '/features/mock-server-page.webp', width: 1500, height: 938 }"
            :phone="{ src: '/features/mock-server-page-390.webp', width: 780, height: 1560 }"
            alt="The Mock server page of Buggregator 2.24.0: ten services to mock in one press, nine rules and ten calls, one without a match"
            address="127.0.0.1:8000/mock-server"
          />
        </div>
        <div>
          <h3>Why it did not match, and a rule from it in one click</h3>
          <AppShot
            :wide="{ src: '/features/mock-server-miss.webp', width: 1500, height: 760 }"
            :phone="{ src: '/features/mock-server-miss-390.webp', width: 780, height: 1560 }"
            alt="A call without a match in Buggregator 2.24.0, with the two rules that were close"
            address="127.0.0.1:8000/mock-server"
          />
        </div>
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="The mock server is on port 8000 under /mock/, next to the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/mock-server.html', label: 'Mock server in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'proxy', text: 'Make a real API slow, busy or silent' },
        { feature: 'httpDumps', text: 'Every call to a mock, to look at and send again' },
        { feature: 'testing', text: 'Wait for a call in a test and check it' },
        { feature: 'mcp', text: 'Your assistant writes the rules' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.mock-page :deep(.feature-section__title) {
  text-wrap: balance;
}

.mock-screens {
  display: grid;
  gap: 36px;
}

.mock-screens > * {
  min-width: 0;
}

.mock-screens h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
