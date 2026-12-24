<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import InspectorStairs from '~/components/features/request-timeline/InspectorStairs.vue'
import SameQuery from '~/components/features/request-timeline/SameQuery.vue'
import TimelineHero from '~/components/features/request-timeline/TimelineHero.vue'
import TimelineShots from '~/components/features/request-timeline/TimelineShots.vue'
import TraceIdJoin from '~/components/features/request-timeline/TraceIdJoin.vue'
import { API_SAMPLE, SENTRY_ENV } from '~/components/features/request-timeline/samples'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12109. The page's own ideas: a slider that turns one line of code
// into 200 queries, the rule for equal queries, and the log and the mail that
// join by the trace id.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('requestTimeline', {
  title: 'Request timeline and N+1 query detection for Laravel, locally — Buggregator',
  description: 'See everything one request did on one time scale: SQL queries, cache, logs, mails, outgoing calls, jobs and errors. Buggregator finds N+1 queries and names the line. From Sentry traces, on your machine. Free and open source.',
})

const hasVideo = featureVideosFor('/features/request-timeline').length > 0

const steps: FeatureStep[] = [
  {
    title: 'Send traces',
    text: 'The Sentry SDK names the file and line only for queries slower than 100 ms. Set the threshold to 0 on your machine. Queries of lazy relations often come without a line even then.',
    code: SENTRY_ENV,
  },
  { title: 'Open a request in Traces', text: 'It opens on the timeline. A script or a test reads the same from the API:', code: API_SAMPLE },
]
</script>

<template>
  <div class="timeline-page">
    <TimelineHero />

    <FeatureSection
      title="When are two queries the same?"
      lead="Numbers, texts and the length of a list do not count. Try your own two: this is the rule the server uses."
      tone="mid"
    >
      <SameQuery />
    </FeatureSection>

    <FeatureSection
      title="One id brings the log and the mail along"
      lead="The failed payment of order NW-20418. Switch on what your app sends with the trace id, and it takes its place on the scale."
    >
      <TraceIdJoin />
    </FeatureSection>

    <FeatureSection
      title="In Inspector, an N+1 looks like a staircase"
      lead="Your app uses the Inspector SDK instead of Sentry? Point it at Buggregator. The same page of 20 orders, step by step."
      tone="mid"
    >
      <InspectorStairs />
    </FeatureSection>

    <FeatureSection title="The same requests in Buggregator">
      <TimelineShots />
      <div v-if="hasVideo" class="timeline-page__video">
        <h3>Request timeline in one minute</h3>
        <FeatureVideoBlock feature="requestTimeline" />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Port 8000 takes the data of the SDK and shows the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/request-timeline.html', label: 'Request timeline in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'Find the slow request first' },
        { feature: 'queues', text: 'What happened to the job this request sent' },
        { feature: 'profiler', text: 'Which function burns the time between the queries' },
        { feature: 'sentry', text: 'The error on the red lane' },
      ]"
    />
  </div>
</template>

<style scoped>
.timeline-page {
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.timeline-page__video {
  max-width: 900px;
  margin: 56px auto 0;
}

.timeline-page__video h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
