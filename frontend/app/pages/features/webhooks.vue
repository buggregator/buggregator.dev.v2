<script setup lang="ts">
import type { CodeTab } from '~/components/features/page/CodeTabs.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import CertificateCard from '~/components/features/webhooks/CertificateCard.vue'
import PayloadPicker from '~/components/features/webhooks/PayloadPicker.vue'
import WebhookCode from '~/components/features/webhooks/WebhookCode.vue'
import WebhookLimits from '~/components/features/webhooks/WebhookLimits.vue'
import WebhookQueue from '~/components/features/webhooks/WebhookQueue.vue'
import WebhookScreens from '~/components/features/webhooks/WebhookScreens.vue'
import WebhooksHero from '~/components/features/webhooks/WebhooksHero.vue'
import { featureVideosFor } from '~/data/feature-videos'
import { SETUP_CONFIG, SETUP_ERROR } from '~/data/webhooks-code'
import { CERTIFICATES } from '~/data/webhooks-demo'

// Design #12160. The page's own ideas: a wiring board whose n8n can be broken
// in three ways, a queue per address, the path of a value, a certificate rule.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('webhooks', {
  title: 'Send Events to Webhooks — Buggregator',
  description: 'Send new Buggregator events as JSON to your endpoint. Filter by type, add a secret header and retry failed deliveries.',
  // The event and the webhooks of the board.
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const hasVideo = featureVideosFor('/features/webhooks').length > 0

// Docker makes a folder of a file that is not there yet: `touch` comes first.
const imageTag = useServerImageTag()
const start = computed<CodeTab[]>(() => [
  { id: 'binary', label: 'Binary' },
  {
    id: 'docker',
    label: 'Docker',
    code: `$ touch buggregator.yaml
$ docker run -p 127.0.0.1:8000:8000 \\
  --add-host=host.docker.internal:host-gateway \\
  -v ./buggregator.yaml:/buggregator.yaml:ro \\
  ghcr.io/buggregator/server:${imageTag.value}`,
  },
])
const steps: FeatureStep[] = [
  { title: 'Name a type and an address', text: 'In buggregator.yaml. Restart Buggregator when you change it.', code: SETUP_CONFIG },
  { title: 'Send an error', text: 'Your address is called right after the event is stored.', code: SETUP_ERROR },
]
</script>

<template>
  <FeaturePage page="webhooks" class="hooks-page">
    <WebhooksHero />

    <WebhookQueue />

    <FeatureSection
      title="Click a value, get its path"
      lead="Each call carries one event, as Buggregator stored it. These three were sent by 2.23.0. Pick the part you want in the message."
    >
      <PayloadPicker />
    </FeatureSection>

    <FeatureSection
      title="Each address has its own certificate rule"
      lead="By default nobody checks. Turn it on for the public address and leave it off for the machine under your desk. Since 2.23.0 one does not change the other."
    >
      <div class="hooks-page__certificates">
        <CertificateCard v-for="certificate in CERTIFICATES" :key="certificate.id" :certificate="certificate" />
      </div>
    </FeatureSection>

    <FeatureSection title="In your code" lead="A few lines are enough on the other end. Check the secret, answer at once, then do the work.">
      <WebhookCode />
    </FeatureSection>

    <FeatureSection
      id="screen" tone="blue"
      title="Try it without a second service"
      lead="Point the webhook at Buggregator itself. The call comes back as an HTTP dump, with every header and the whole body to open."
    >
      <WebhookScreens />
    </FeatureSection>

    <FeatureSection v-if="hasVideo" title="From an error to your chat, in one minute">
      <FeatureVideoBlock feature="webhooks" />
    </FeatureSection>

    <FeatureSection title="What a webhook does not do">
      <WebhookLimits />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="The web UI is on port 8000. Your webhooks are in a file next to it."
      :start-tabs="start"
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/webhooks.html', label: 'Webhooks in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'httpDumps', text: 'Catch the webhooks others send you, and replay them' },
        { feature: 'sentry', text: 'Where the errors come from' },
        { feature: 'email', text: 'Every mail your app sends, and a webhook for each' },
        { feature: 'testing', text: 'A test asks for the event and needs no webhook' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.hooks-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.hooks-page__certificates {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

@media (max-width: 999px) {
  .hooks-page__certificates {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
