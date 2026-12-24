<script setup lang="ts">
import CspHero from '~/components/features/csp-reports/CspHero.vue'
import CspInCode from '~/components/features/csp-reports/CspInCode.vue'
import CspLanes from '~/components/features/csp-reports/CspLanes.vue'
import CspStair from '~/components/features/csp-reports/CspStair.vue'
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'

// Design #12113. The page's own ideas are the policy the visitor writes and
// the checkout it breaks.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('csp', {
  title: 'Catch CSP Violation Reports Locally: report-uri and report-to — Buggregator',
  description: 'See what your Content Security Policy blocks while you write it. Buggregator catches report-uri and Reporting API (report-to) reports from the browser: the page, the rule, what was blocked and where. Free and open source.',
})

const steps: FeatureStep[] = [
  {
    title: 'Add the address to your policy',
    text: 'Start with Report-Only: the browser reports and blocks nothing. The last word of the address is the project.',
    code: {
      id: 'header',
      label: 'Header',
      lang: 'yaml',
      code: 'Content-Security-Policy-Report-Only: default-src \'self\'; report-uri http://localhost:8000/csp/shop',
    },
  },
  { title: 'Click through your app', text: 'Each thing the policy would block is a line in CSP reports.' },
]
</script>

<template>
  <div>
    <CspHero />

    <FeatureSection
      title="Tighten it step by step, and the list gets short"
      lead="The same checkout in Chromium, five versions of its policy. Allow what you know. What is left at the end is what the policy is for."
      tone="mid"
    >
      <CspStair />
    </FeatureSection>

    <FeatureSection
      title="On http, report-to is silent"
      lead="It is the newer way, so it is tempting to add it next to report-uri. On a local http address that turns the reports off: with both in the policy Chrome ignores report-uri, and report-to needs https."
    >
      <CspLanes />
    </FeatureSection>

    <FeatureSection
      title="From the report to the line"
      lead="«inline» alone does not help when a page has nine inline scripts. Add 'report-sample' to the policy, and the browser quotes the first 40 characters of the one it blocked."
      tone="mid"
    >
      <CspInCode />
    </FeatureSection>

    <FeatureSection title="One page view, seven reports" :width="1140">
      <FeatureVideoBlock feature="csp">
        <AppShot
          :wide="{ src: '/features/csp-list.webp', width: 1500, height: 1008 }"
          :phone="{ src: '/features/csp-list-390.webp', width: 780, height: 1560 }"
          alt="The CSP reports page of Buggregator: seven reports of one checkout page, each with its directive and what was blocked"
          address="127.0.0.1:8000/csp"
        />
      </FeatureVideoBlock>
      <h3 class="csp-report-title">Open one: the directive, the line, the policy as the browser got it</h3>
      <AppShot
        :wide="{ src: '/features/csp-report.webp', width: 1500, height: 551 }"
        :phone="{ src: '/features/csp-report-390.webp', width: 780, height: 1200 }"
        alt="One CSP report opened in Buggregator: the page, the directive, what was blocked, the source line and the policy"
        address="127.0.0.1:8000/csp"
      />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Reports arrive on port 8000, next to the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/csp.html', label: 'CSP reports in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'sentry', text: 'The errors of the same page, with the stack' },
        { feature: 'htmlPages', text: 'Send any HTML page and look at it' },
        { feature: 'proxy', text: 'See every API call your app makes' },
        { feature: 'httpDumps', text: 'The whole request, header by header' },
      ]"
    />
  </div>
</template>

<style scoped>
.csp-report-title {
  margin: 36px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
