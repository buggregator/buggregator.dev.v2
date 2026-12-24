<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import CallTree from '~/components/features/xdebug/CallTree.vue'
import LoopReference from '~/components/features/xdebug/LoopReference.vue'
import ReleaseOrStop from '~/components/features/xdebug/ReleaseOrStop.vue'
import WhoDrives from '~/components/features/xdebug/WhoDrives.vue'
import XdebugHero from '~/components/features/xdebug/XdebugHero.vue'
import type { RecordedRequest } from '~/components/features/xdebug/calls'
import type { Session } from '~/components/features/xdebug/debugger'
import { compose, PHP_INI, RECORD, WITH_IDE } from '~/components/features/xdebug/samples'
import recordedRequest from '~/components/features/xdebug/recorded-request.json'
import recordedSession from '~/components/features/xdebug/session.json'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12112. The page's own idea: the visitor debugs a real request, and
// two steps change a price on the receipt that no line touches.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('xdebug', {
  title: 'Debug PHP with Xdebug Locally — Buggregator',
  description: 'Step through PHP with Xdebug in a browser, IDE or MCP client. Record a request as a call tree and inspect it locally.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const session = recordedSession as unknown as Session
const checkout = session.sources['/app/src/CheckoutController.php']!
const hasVideo = featureVideosFor('/features/xdebug').length > 0

const imageTag = useServerImageTag()
const turnOn = computed<CodeTab[]>(() => [
  { id: 'binary', label: 'Binary' },
  { id: 'compose', label: 'Docker', lang: 'yaml', code: compose(imageTag.value) },
  { id: 'ide', label: 'With an IDE', lang: 'env', code: WITH_IDE },
])

const steps: FeatureStep[] = [
  {
    title: 'Point Xdebug at it',
    text: 'With trigger, only the requests you choose are debugged.',
    code: { id: 'ini', label: 'php.ini', lang: 'ini', code: PHP_INI },
  },
  {
    title: 'Pause',
    text: 'Open the Xdebug page, add a breakpoint such as /app/src/Cart.php:15, and send the request with ?XDEBUG_TRIGGER=1. A line with xdebug_break(); works too.',
  },
]
</script>

<template>
  <FeaturePage page="xdebug" class="xdebug-page">
    <XdebugHero :session="session" />

    <FeatureSection title="The loop is over. The reference is not">
      <template #lead>
        After <code>foreach ($prices as &amp;$price)</code>, <code>$price</code> is still tied to the last row. The next loop puts every price into it, so the candle first costs as much as the mugs, then as much as the lamp. PHP gives no warning.
      </template>
      <LoopReference />
    </FeatureSection>

    <FeatureSection
      title="Release or Stop? The card is already charged"
      lead="The script waits between the payment and the receipt mail. Both buttons end the pause. Only one of them sends the mail."
    >
      <ReleaseOrStop :lines="checkout" />
      <p class="xdebug-page__foot">Forgot about a paused script? After 10 minutes without a command it is released, so it does not hold a PHP worker or an open transaction.</p>
    </FeatureSection>

    <FeatureSection
      title="Your IDE, you, or your agent: one of them steps"
      lead="If your IDE answers, it drives and Buggregator only reads. If it does not, you step on the page, or an AI agent does it over MCP."
    >
      <WhoDrives />
    </FeatureSection>

    <FeatureSection
      title="Or record the whole request and read it later"
      lead="No breakpoint, no pause. Xdebug writes down every call with its arguments, its return value, its time and its memory. You send the file, and Buggregator turns it into a tree."
    >
      <div class="xdebug-page__record">
        <CodeTabs :tabs="[{ id: 'record', label: 'Record a request', code: RECORD }]" label="Record a request" />
        <CallTree :request="recordedRequest as RecordedRequest" />
      </div>
      <p class="xdebug-page__foot">A second tab lists the slowest calls. Your agent can read the recording too. Buggregator keeps the last 20.</p>
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same pause in Buggregator">
      <AppShot
        :wide="{ src: '/features/xdebug-pause.webp', width: 1500, height: 896 }"
        :phone="{ src: '/features/xdebug-pause-390.webp', width: 780, height: 1688 }"
        alt="The Xdebug page of Buggregator 2.23.0: paused on line 17 of Cart.php, $price and the candle marked as changed"
        address="127.0.0.1:8000/xdebug"
      />
      <h3>The recorded request, call by call</h3>
      <AppShot
        :wide="{ src: '/features/xdebug-trace.webp', width: 1500, height: 896 }"
        :phone="{ src: '/features/xdebug-trace-390.webp', width: 780, height: 1688 }"
        alt="A recorded request in Buggregator 2.23.0: the tree of calls with time and memory"
        address="127.0.0.1:8000/xdebug-trace"
      />
      <template v-if="hasVideo">
        <h3>Xdebug in a minute and a half</h3>
        <FeatureVideoBlock feature="xdebug" />
      </template>
    </FeatureSection>

    <FeatureSetupSteps
      start-title="Start Buggregator with the Xdebug proxy"
      start-text="It is off by default. Port 9003 is where Xdebug connects. The proxy has no login: keep the port on 127.0.0.1 or inside your Docker network."
      :start-tabs="turnOn"
      :binary-env="{ XDEBUG_PROXY_ENABLED: 'true' }"
      :ports="[8000, 9003]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/xdebug.html', label: 'Xdebug in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'profiler', text: 'Which function burns the time' },
        { feature: 'mcp', text: 'What else your agent can read' },
        { feature: 'dumps', text: 'A quick look without a pause' },
        { feature: 'sentry', text: 'The error that made you look' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
/* The app's own dark surfaces: every drawn part of its screen uses them. */
.xdebug-page {
  --xd-line: var(--line);
  --xd-panel: var(--surface-2);
  --xd-bar: var(--bg-soft);
  --xd-code: var(--code-bg);
  --xd-paused: var(--accent-soft);
  --xd-muted: var(--text-3);

  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.xdebug-page__foot {
  max-width: 46em;
  margin-top: 20px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.xdebug-page__record {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
  gap: 20px;
  align-items: start;
}

.xdebug-page h3 {
  margin: 40px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

@media (max-width: 1199px) {
  .xdebug-page__record {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
