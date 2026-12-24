<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import CertificateRestart from '~/components/features/http-proxy/CertificateRestart.vue'
import CodeWords from '~/components/features/http-proxy/CodeWords.vue'
import ProxyHero from '~/components/features/http-proxy/ProxyHero.vue'
import ProxyInCode from '~/components/features/http-proxy/ProxyInCode.vue'
import RetryCompare from '~/components/features/http-proxy/RetryCompare.vue'
import RetryOdds from '~/components/features/http-proxy/RetryOdds.vue'
import SilentApi from '~/components/features/http-proxy/SilentApi.vue'

// Design #12111. The page's own ideas: one payment under five rules, ten
// clients against a silent API, a retry that never runs, the odds of a retry.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('proxy', {
  title: 'HTTP proxy: see outgoing API calls and test failures — Buggregator',
  description: 'See every HTTP and HTTPS call your app makes, with its answer. Then make that API busy, slow or silent with one rule and watch what your app does. PHP, Node.js, Python, Go. Free and open source.',
})

const steps: FeatureStep[] = [
  {
    title: 'Send your app through it',
    text: 'Trust the certificate once, then set the proxy for your dev environment.',
    code: { id: 'trust', label: 'Proxy', lang: 'sh', code: '$ buggregator proxy trust\n$ export HTTPS_PROXY=http://127.0.0.1:8080' },
  },
  { title: 'Make a call', text: 'It is under HTTP dumps, with its answer. Rules are in the tab next to it.' },
]
</script>

<template>
  <div class="proxy-page">
    <ProxyHero />

    <FeatureSection
      title="An API goes silent. Five of ten clients never give up"
      lead="We gave ten HTTP clients a rule that never answers, each with its default settings. Those with no timeout waited until the proxy hung up, after five minutes. Pick one to see its setting."
      tone="mid"
    >
      <SilentApi />
    </FeatureSection>

    <FeatureSection
      title="A retry on ConnectException misses a dropped connection"
      lead="It looks right in a review. Turn on three rules, and one of them shows a retry that never runs: in Guzzle 7 a connection that breaks after it was opened is a RequestException."
    >
      <RetryCompare />
    </FeatureSection>

    <FeatureSection
      title="Let one call in five fail, and see what a retry is worth"
      lead="Real APIs are seldom down. They fail now and then. A rule can act on a part of the calls and let the others through to the real API."
      tone="mid"
    >
      <RetryOdds />
    </FeatureSection>

    <FeatureSection title="Trust the certificate once, and keep the check on">
      <template #lead>
        <CodeWords text="To read HTTPS, the proxy signs with its own certificate. Since 2.23.0 it stays on your disk, so your app needs no `verify => false`, and a restart changes nothing." />
      </template>
      <CertificateRestart />
    </FeatureSection>

    <FeatureSection
      title="In your code, and in your tests"
      lead="The app gets the proxy from its environment. The rule comes from the screen, a file, a test or your AI assistant."
      tone="mid"
    >
      <ProxyInCode />
    </FeatureSection>

    <FeatureSection id="screen" title="The rules, and the calls they changed" :width="1160">
      <div class="proxy-shots">
        <FeatureVideoBlock feature="proxy" />
        <div>
          <h3>Rules on the left, the calls they took on the right. The first match wins</h3>
          <AppShot
            :wide="{ src: '/features/http-proxy-rules.webp', width: 1500, height: 750 }"
            :phone="{ src: '/features/http-proxy-rules-390.webp', width: 780, height: 1560 }"
            alt="The Proxy rules page of Buggregator 2.23.0: five rules and the calls they changed"
            address="127.0.0.1:8000/http-dump/rules"
          />
        </div>
        <div>
          <h3>One call: what the app sent, what it got, and which rule did it</h3>
          <AppShot
            :wide="{ src: '/features/http-proxy-call.webp', width: 1500, height: 635 }"
            :phone="{ src: '/features/http-proxy-call-390.webp', width: 780, height: 1560 }"
            alt="A captured call in Buggregator 2.23.0: the rule Delivery is slow held it, then the real API answered"
            address="127.0.0.1:8000/http-dump"
          />
        </div>
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="The web UI is on port 8000, the proxy on 8080."
      :ports="[8000, 8080]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/http-proxy.html', label: 'HTTP proxy in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'httpDumps', text: 'Send a captured call again, or save it as cURL or HAR' },
        { feature: 'mock', text: 'Answers for an API that does not exist yet' },
        { feature: 'llm', text: 'Prompts, tokens and cost of calls that pass the proxy' },
        { feature: 'mcp', text: 'Your assistant sets the rules and reads the calls' },
      ]"
    />
  </div>
</template>

<style scoped>
/* These headings are long: no last line of one word. */
.proxy-page :deep(.feature-section__title) {
  text-wrap: balance;
}

.proxy-shots {
  display: grid;
  gap: 36px;
}

.proxy-shots h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
