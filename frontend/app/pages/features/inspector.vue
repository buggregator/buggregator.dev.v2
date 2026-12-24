<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import InspectorHero from '~/components/features/inspector/InspectorHero.vue'
import InspectorShots from '~/components/features/inspector/InspectorShots.vue'
import ProjectAddress from '~/components/features/inspector/ProjectAddress.vue'
import UnnamedStretch from '~/components/features/inspector/UnnamedStretch.vue'
import WorkerPeaks from '~/components/features/inspector/WorkerPeaks.vue'
import type { RunSet } from '~/components/features/inspector/runs'
import runSet from '~/components/features/inspector/runs.json'
import { API_ANSWER, IN_CODE, SETUP } from '~/components/features/inspector/samples'
import { FEATURE_PAGES } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12159. The page's own idea: one export written three ways, and the
// memory each way took, on 12 measured runs.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('inspector', {
  title: 'Inspector: Time and Memory of Every PHP Run — Buggregator',
  description: 'Inspect the time and memory of PHP requests, commands and jobs locally with the Inspector SDK for Laravel and PHP.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const { exports: exportRuns, invoice } = runSet as unknown as RunSet
const hasVideo = featureVideosFor(FEATURE_PAGES.inspector.to).length > 0

const steps: FeatureStep[] = [
  {
    title: 'Point the SDK at it',
    text: 'In Docker Compose write buggregator instead of 127.0.0.1. In Laravel, web requests also need the WebRequestMonitoring middleware.',
    code: SETUP,
  },
  {
    title: 'Run something',
    text: 'php artisan inspector:test, any command, or a page of your app. Then open Inspector.',
  },
]
</script>

<template>
  <FeaturePage page="inspector">
    <InspectorHero :exports="exportRuns" />

    <FeatureSection
      title="An empty stretch is time without a name"
      lead="The Laravel package reports queries, HTTP calls and views. Your own slow code stays blank until you give it a name."
    >
      <UnnamedStretch :invoice="invoice" />
      <p class="inspector-note">
        Many equal steps in a row are often an N+1 query. <NuxtLink :to="FEATURE_PAGES.requestTimeline.to">Request timeline</NuxtLink> shows how it looks and, when available, the source line.
      </p>
    </FeatureSection>

    <FeatureSection title="In a worker, the peak can belong to another job" lead="Three jobs, one PHP process. Move the big one and look at the invoices.">
      <WorkerPeaks />
    </FeatureSection>

    <FeatureSection
      title="The project is part of the address"
      lead="Several apps on one Buggregator? Put a name into the URL. A new project appears with its first event."
    >
      <ProjectAddress />
    </FeatureSection>

    <FeatureSection
      title="Two lines in Laravel, a few in plain PHP"
      lead="It is the SDK of inspector.dev, only the address is yours. Commands and queue jobs report by themselves, web requests need one middleware."
    >
      <div class="inspector-code">
        <div>
          <h3>Your app sends</h3>
          <CodeTabs :tabs="IN_CODE" label="Send to Inspector" />
        </div>
        <div>
          <h3>Your script or assistant asks</h3>
          <CodeTabs :tabs="[{ id: 'api', label: 'curl', code: API_ANSWER }]" label="Ask for the last run" />
        </div>
      </div>
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same runs in Buggregator">
      <InspectorShots />
      <div v-if="hasVideo" class="inspector-video">
        <h3>Inspector in one minute</h3>
        <FeatureVideoBlock feature="inspector" />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Port 8000 takes the data of the SDK and shows the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/inspector.html', label: 'Inspector in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'requestTimeline', text: 'Queries, logs and mail of one request, and the N+1 query' },
        { feature: 'profiler', text: 'Which function takes the time and the memory' },
        { feature: 'queues', text: 'Attempts, waiting time and failures of a job' },
        { feature: 'metrics', text: 'Time and memory over the last hour, as charts' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.inspector-note {
  max-width: 40em;
  margin-top: 28px;
  font-size: 17px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.inspector-note a {
  color: theme('colors.accent.DEFAULT');
  text-decoration: underline;
}

.inspector-note a:hover {
  color: theme('colors.accent.hover');
}

.inspector-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.inspector-code h3,
.inspector-video h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.inspector-video {
  max-width: 900px;
  margin: 56px auto 0;
}

@media (max-width: 899px) {
  .inspector-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
