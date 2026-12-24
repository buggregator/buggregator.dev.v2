<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import DumpsHero from '~/components/features/http-dumps/DumpsHero.vue'
import DumpsInCode from '~/components/features/http-dumps/DumpsInCode.vue'
import ExportFormats from '~/components/features/http-dumps/ExportFormats.vue'
import ReencodedBody from '~/components/features/http-dumps/ReencodedBody.vue'
import RequestParts from '~/components/features/http-dumps/RequestParts.vue'
import WhoAnswers from '~/components/features/http-dumps/WhoAnswers.vue'
import { FEATURE_PAGES } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12111. The page's own ideas: a webhook to send again with its
// signature counted live, the bytes of one request beside its parts, the same
// body after four languages.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('httpDumps', {
  title: 'Inspect and Replay Webhooks and HTTP Requests Locally — Buggregator',
  description: 'Capture any HTTP request: method, URL, headers, cookies, form data and files. Send a webhook again, as it came or changed, or export it as cURL, .http or HAR. A local webhook.site for development. Free and open source.',
})

const hasVideo = featureVideosFor(FEATURE_PAGES.httpDumps.to).length > 0

const steps: FeatureStep[] = [
  {
    title: 'Send a request to it',
    text: 'Put http-dump@ in front of the host, or add the header X-Buggregator-Event: http-dump.',
    code: { id: 'send', label: 'curl', code: '$ curl http://http-dump@127.0.0.1:8000/any/path -d hello=world' },
  },
  {
    title: 'Open the request',
    text: 'It is under HTTP dumps at once. A service on the internet cannot reach 127.0.0.1: put a tunnel in front of port 8000 for its webhooks.',
  },
]
</script>

<template>
  <div>
    <DumpsHero />

    <FeatureSection
      title="One request, taken apart"
      lead="A customer sends back a lamp: a form, a photo, two cookies. These are the bytes that arrived, and what Buggregator makes of them. Pick a row to find its bytes."
      tone="mid"
    >
      <RequestParts />
    </FeatureSection>

    <FeatureSection
      title="Decode the body, encode it again, and the signature is wrong"
      lead="A webhook is signed as bytes. Many handlers check the signature of the parsed and re-encoded JSON, and refuse a perfectly good webhook. We ran the same body through four languages. None gave the same bytes back."
    >
      <ReencodedBody />
      <p class="dumps-note">Buggregator replays the bytes it kept. If the original webhook fits and yours does not, the difference is in your code.</p>
    </FeatureSection>

    <FeatureSection
      title="Take the request with you"
      lead="The webhook from the top of this page, as Buggregator 2.23.0 exports it. Up to 100 requests go into one file."
      tone="mid"
    >
      <ExportFormats />
      <p class="dumps-note">All three, cURL, <code>.http</code> and HAR, hold the captured credentials: passwords, tokens and cookies as they came. Look through a file before you share it.</p>
    </FeatureSection>

    <FeatureSection
      title="In your code, and in your tests"
      lead="Give your app Buggregator's address instead of the receiver's. A test can wait until the request is there."
    >
      <DumpsInCode />
    </FeatureSection>

    <FeatureSection title="Do you need an answer too?" lead="All three keep the request in the same list. They differ in who answers." tone="mid">
      <WhoAnswers />
    </FeatureSection>

    <FeatureSection id="screen" title="The same webhook in Buggregator" :width="1160">
      <div class="dumps-shots">
        <div>
          <h3>Change the address, a header or the body, send it, and read the answer</h3>
          <p>Buggregator sends the request, so use an address it can reach. It is a real request with the captured passwords and tokens: it can charge a card a second time.</p>
          <AppShot
            :wide="{ src: '/features/http-dumps-replay.webp', width: 1500, height: 1000 }"
            :phone="{ src: '/features/http-dumps-replay-390.webp', width: 780, height: 1560 }"
            alt="The replay dialog of Buggregator 2.23.0: address, headers, the body and the answer 200"
            address="127.0.0.1:8000/http-dump"
          />
        </div>
        <div>
          <h3>The return form: query, fields, headers, cookies and the photo</h3>
          <AppShot
            :wide="{ src: '/features/http-dumps-return.webp', width: 1500, height: 938 }"
            :phone="{ src: '/features/http-dumps-return-390.webp', width: 780, height: 1560 }"
            alt="A captured form in Buggregator 2.23.0 with query parameters, post data and headers"
            address="127.0.0.1:8000/http-dump"
          />
        </div>
      </div>
    </FeatureSection>

    <FeatureSection v-if="hasVideo" title="HTTP dumps at work" tone="mid" :width="1100">
      <FeatureVideoBlock feature="httpDumps" />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Requests arrive on port 8000, next to the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/http-dumps.html', label: 'HTTP dumps in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'proxy', text: 'The calls your app makes, with their answers' },
        { feature: 'mock', text: 'An answer you write, for an API that is not ready' },
        { feature: 'mcp', text: 'Your tests and your assistant read the same requests' },
        { feature: 'email', text: 'Every email your app sends' },
      ]"
    />
  </div>
</template>

<style scoped>
.dumps-note {
  max-width: 56em;
  margin-top: 16px;
  font-size: 14.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.dumps-note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
}

.dumps-shots {
  display: grid;
  gap: 36px;
}

.dumps-shots h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.dumps-shots p {
  max-width: 46em;
  margin: -6px 0 16px;
  font-size: 15.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}
</style>
