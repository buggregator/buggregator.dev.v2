<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import RichLine from '~/components/features/page/RichLine.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import JobEnvelope from '~/components/features/queue-jobs/JobEnvelope.vue'
import QueueHero from '~/components/features/queue-jobs/QueueHero.vue'
import RefundAttempts from '~/components/features/queue-jobs/RefundAttempts.vue'
import RequestPairs from '~/components/features/queue-jobs/RequestPairs.vue'
import { refundTimes, type QueueData } from '~/components/features/queue-jobs/queue-run'
import queueRuns from '~/components/features/queue-jobs/queue-runs.json'
import { REFUND_LOG, sendersOf } from '~/components/features/queue-jobs/queue-story'
import { ASK, SETUP } from '~/components/features/queue-jobs/samples'

// Design #12112. The page's own idea: a sign-in code that waits behind an
// export, and two switches that show what helps, on four measured runs.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('queues', {
  title: 'Queue Jobs: Wait Time, Attempts and Failures — Buggregator',
  description: 'See every job of your Laravel queue: how long it waited, how long it ran, each attempt with its error, and the request that sent it.',
  fonts: ['JetBrainsMono-Medium'],
})

const data = queueRuns as QueueData
const times = refundTimes(data.refund.attempts)

const NOT_SENT = [
  { title: 'What was inside the job', text: 'Need the values? Put `ray($this->order)` into `handle()`, and they are in the feed.' },
  { title: 'A job that still runs', text: 'An attempt arrives when it ends.' },
  { title: 'Whether it will be tried again', text: '“Failed” is the last attempt so far. Your worker decides what comes next, and it does the retries.' },
]

const steps: FeatureStep[] = [
  {
    title: 'Turn on traces and queue tracing',
    text: 'A published config/sentry.php may have queue tracing off. The second tab shows the line to look for.',
    code: SETUP,
  },
  {
    title: 'Restart the worker',
    text: 'php artisan queue:restart. A worker keeps its old settings until then. Jobs of the sync driver run inside the request and are not listed here.',
  },
]
</script>

<template>
  <FeaturePage page="queues" class="queue-page">
    <QueueHero :runs="data.runs" />

    <FeatureSection title="Refused twice, paid back on the third try">
      <template #lead>
        The refund of order NW-20418. The last line of the worker says <code>{{ REFUND_LOG }}</code>. From the click to the money it took {{ times.total.toFixed(1) }} seconds, and {{ times.work.toFixed(1) }} of them were work.
      </template>
      <RefundAttempts :attempts="data.refund.attempts" />
    </FeatureSection>

    <FeatureSection
      title="From the job back to the click"
      lead="The request and its job carry the same message ID, so Buggregator can join them. Choose one to see its pair."
    >
      <RequestPairs :senders="sendersOf(data)" />
    </FeatureSection>

    <FeatureSection
      class="queue-label"
      title="Sentry sends the label, not the contents"
      lead="So three things are not in Buggregator, and it helps to know them."
      split
    >
      <template #aside>
        <ul class="queue-label__list">
          <li v-for="item in NOT_SENT" :key="item.title"><b>{{ item.title }}</b><RichLine :text="item.text" /></li>
        </ul>
      </template>
      <JobEnvelope :refund="data.refund" />
    </FeatureSection>

    <FeatureSection
      class="queue-ask"
      title="Ask for it from a script"
      lead="The same data over HTTP and as an MCP tool. The answers here are from the jobs on this page."
      split
    >
      <CodeTabs :tabs="ASK" label="Ways to ask" />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same jobs in Buggregator">
      <div class="queue-shots">
        <FeatureVideoBlock feature="queues">
          <AppShot
            :wide="{ src: '/features/queue-list.webp', width: 1500, height: 646 }"
            :phone="{ src: '/features/queue-list-390.webp', width: 780, height: 1520 }"
            alt="The list of queue jobs in Buggregator 2.23.0: RefundPayment retried, SendSignInCode done, one ResizePhoto failed"
            address="127.0.0.1:8000/sentry/queues"
          />
        </FeatureVideoBlock>
        <p>Show only the failed or the retried jobs; with more than one queue, filter by queue too. The average run of the period stands over the column.</p>
        <h3>The refund, opened</h3>
        <AppShot
          :wide="{ src: '/features/queue-refund.webp', width: 1500, height: 792 }"
          :phone="{ src: '/features/queue-refund-390.webp', width: 780, height: 1688 }"
          alt="The job RefundPayment: done after 3 attempts, with the pauses on a line and the error of each attempt"
          address="127.0.0.1:8000/sentry/queues"
        />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Jobs come in with the traces of the Sentry SDK, on port 8000."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/queues.html', label: 'Queue jobs in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'The whole way through your services' },
        { feature: 'requestTimeline', text: 'Queries, logs and mail of one request' },
        { feature: 'cron', text: 'Tasks that did not run on time' },
        { feature: 'sentry', text: 'The error behind a failed attempt' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.queue-page :deep(.feature-section__title) {
  text-wrap: balance;
}

.queue-label {
  --split-columns: minmax(0, 1.05fr) minmax(0, 1fr);
}

.queue-label__list {
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
}

.queue-label__list li {
  padding: 14px 0;
  border-top: 1px solid theme('colors.landing-border');
}

.queue-label__list b {
  display: block;
  font-weight: 600;
}

.queue-label__list .rich-line {
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.queue-label__list :deep(code) {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  font-variant-ligatures: none;
  color: var(--text-2);
}

/* The envelope stands first, on the left; the heading is read first. */
.queue-label :deep(.feature-section__body) {
  order: -1;
}

.queue-ask {
  --split-columns: minmax(0, 0.62fr) minmax(0, 1fr);
}

.queue-shots h3 {
  margin: 40px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.queue-shots p {
  max-width: 52em;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (min-width: 900px) {
  .queue-label :deep(.feature-section__split) {
    gap: 56px;
    align-items: center;
  }

  .queue-ask :deep(.feature-section__split) {
    gap: 48px;
  }
}

@media (min-width: 900px) and (max-width: 1199px) {
  .queue-ask {
    --split-columns: minmax(0, 1fr);
  }

  .queue-ask :deep(.feature-section__split) {
    gap: 24px;
  }

  .queue-label :deep(.feature-section__split) {
    gap: 36px;
  }
}

/* The three answers differ in length: the page does not jump between them. */
@media (min-width: 1200px) {
  .queue-ask :deep(.code-sample) {
    min-height: 276px;
  }
}

@media (max-width: 899px) {
  .queue-label :deep(.feature-section__split) {
    display: flex;
    flex-direction: column;
    gap: 36px;
  }

  .queue-label :deep(.feature-section__body) {
    align-self: stretch;
    margin-top: 0;
  }
}
</style>
