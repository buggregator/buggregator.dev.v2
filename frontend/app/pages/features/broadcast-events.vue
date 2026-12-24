<script setup lang="ts">
import BroadcastHero from '~/components/features/broadcast/BroadcastHero.vue'
import BroadcastLimits from '~/components/features/broadcast/BroadcastLimits.vue'
import ChannelFold from '~/components/features/broadcast/ChannelFold.vue'
import EnvHosts from '~/components/features/broadcast/EnvHosts.vue'
import PassOn from '~/components/features/broadcast/PassOn.vue'
import { REVERB_ENV } from '~/components/features/broadcast/samples'
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'

// Design #12113. The page's own ideas: one stuck page with three causes, 38
// channels in one row, and what happens to an event on its way to Reverb.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('broadcast', {
  title: 'Debug Laravel Reverb and Pusher Broadcasts Locally — Buggregator',
  description: 'See every event your backend broadcasts through Laravel Reverb, Pusher or soketi: channel, payload and what changed since the last one. Events go on to your real server, so the browser keeps working. Free and open source.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const steps: FeatureStep[] = [
  {
    title: 'Point the backend at it',
    text: 'The app id, key and secret stay as they are.',
    code: { id: 'reverb', label: 'Laravel Reverb', lang: 'env', code: REVERB_ENV },
  },
  { title: 'Open Broadcast in the menu', text: 'The first event brings its channel with it.' },
]
</script>

<template>
  <div class="broadcast-page">
    <BroadcastHero />

    <FeatureSection
      title="38 product channels, one row"
      lead="A shop sends stock changes on a channel per product, and the list of channels fills up. From five on, Buggregator folds numbered channels into one row, and your order stays in sight."
      tone="mid"
    >
      <ChannelFold />
    </FeatureSection>

    <FeatureSection
      title="Keep the live page alive while you watch"
      lead="On its own, Buggregator takes the event and the browser gets nothing. Name your real server, and each event is stored and then sent on, signed as your app signed it."
    >
      <PassOn />
    </FeatureSection>

    <FeatureSection
      title="Two hosts in .env, and they are not the same"
      lead="Only the backend moves to Buggregator. The page keeps its WebSocket to the real server."
      tone="mid"
    >
      <EnvHosts />
    </FeatureSection>

    <FeatureSection title="The lost value in Buggregator" :width="1140">
      <AppShot
        :wide="{ src: '/features/broadcast-lost-value.webp', width: 1500, height: 797 }"
        :phone="{ src: '/features/broadcast-lost-value-390.webp', width: 780, height: 1560 }"
        alt="The Broadcast page of Buggregator 2.23.0: channels on the left; the event order.status is open, its status changed from packed to null"
        address="127.0.0.1:8000/broadcast"
      />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Broadcasts arrive on port 8000 and go on to your Reverb on port 8080. The HTTP proxy of Buggregator uses 8080 too, so the binary starts it on 8081."
      :ports="[8000]"
      :env="{ BROADCAST_UPSTREAM: 'http://host.docker.internal:8080' }"
      :binary-env="{ PROXY_ADDR: '127.0.0.1:8081', BROADCAST_UPSTREAM: 'http://localhost:8080' }"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/broadcast.html', label: 'Broadcast events in the documentation' }"
    />

    <FeatureSection title="What it does not do">
      <BroadcastLimits />
    </FeatureSection>

    <FeatureRelated
      :links="[
        { feature: 'httpDumps', text: 'Webhooks and any other request your app sends' },
        { feature: 'queues', text: 'A broadcast waits in the queue first' },
        { feature: 'mock', text: 'Answers of an API that is not ready' },
        { feature: 'mcp', text: 'Read the events from a test or an assistant' },
      ]"
    />
  </div>
</template>

<!-- Colours of the channel kinds, always with the word beside. -->
<style scoped>
.broadcast-page {
  --kind-private: #c4b5fd;
  --kind-public: #7dd3fc;
  --kind-presence: #6ee7b7;

  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.broadcast-page :deep(.channel-kind--private) { color: var(--kind-private); }
.broadcast-page :deep(.channel-kind--public) { color: var(--kind-public); }
.broadcast-page :deep(.channel-kind--presence) { color: var(--kind-presence); }
</style>
