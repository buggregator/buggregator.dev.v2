<script setup lang="ts">
import CronClocks from '~/components/features/cron-monitoring/CronClocks.vue'
import CronHero from '~/components/features/cron-monitoring/CronHero.vue'
import CronInCode from '~/components/features/cron-monitoring/CronInCode.vue'
import CronLimits from '~/components/features/cron-monitoring/CronLimits.vue'
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'

// Design #12113. The page's own idea is the night the visitor can replay.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('cron', {
  title: 'Local Cron Monitoring for Scheduled Jobs: Sentry Crons and Ping URLs — Buggregator',
  description: 'See which scheduled jobs ran, failed, never started or never finished. Jobs report through Sentry Crons check-ins or a plain ping URL with curl. Missed and hung runs are marked. Locally, without a Sentry account. Free and open source.',
})

const steps: FeatureStep[] = [
  {
    title: 'Add the pings to your script',
    text: 'One at the start, one at the end. Set tz to the time zone of the server the job runs on; without it the schedule is read as UTC.',
    code: {
      id: 'ping',
      label: 'Ping URL',
      lang: 'sh',
      code: `curl -fsS "http://127.0.0.1:8000/ping/backup/start?schedule=0+2+*+*+*&tz=Europe/Berlin"

if ./backup.sh; then
  curl -fsS http://127.0.0.1:8000/ping/backup
else
  curl -fsS http://127.0.0.1:8000/ping/backup/fail
fi`,
    },
  },
  { title: 'Open Sentry › Crons', text: 'The job is there after its first ping.' },
]

const LIMITS = [
  { title: 'No alerts', text: 'You see a missed run when you look. Nobody gets a message.' },
  { title: 'No runs of its own', text: 'It watches your scheduler and does not start jobs.' },
  { title: 'No guess while it was off', text: 'A run due while Buggregator was down shows as «Missed?».' },
]
</script>

<template>
  <div class="cron-page">
    <CronHero />

    <FeatureSection
      title="Late is fine. Missed is not. You set the line"
      lead="A job due at 02:00 rarely starts at 02:00 sharp. The margin says how long to wait for it, the max runtime says when a running job counts as stuck. Move the run and see what it becomes."
      tone="mid"
    >
      <CronLimits />
    </FeatureSection>

    <FeatureSection
      title="On 28 March there is no 02:30"
      lead="When the clocks change, one night loses an hour and another has it twice. Buggregator counts in the time zone of the job, so it does not call a run missed that could never happen."
    >
      <CronClocks />
    </FeatureSection>

    <FeatureSection
      title="Three lines of curl, or the Sentry SDK you have"
      lead="The first report creates the job. There is nothing to set up in Buggregator."
      tone="mid"
    >
      <CronInCode />
    </FeatureSection>

    <FeatureSection title="What needs you comes first" :width="1140">
      <FeatureVideoBlock feature="cron">
        <AppShot
          :wide="{ src: '/features/cron-list.webp', width: 1500, height: 750 }"
          :phone="{ src: '/features/cron-list-390.webp', width: 780, height: 1560 }"
          alt="The Crons page of Buggregator: three jobs that need attention on top, then the jobs that are fine, each with its last 20 runs"
          address="127.0.0.1:8000/sentry/crons"
        />
      </FeatureVideoBlock>
      <h3 class="cron-page__shot-title">Open a job: every run, how long it took, and what it said</h3>
      <AppShot
        :wide="{ src: '/features/cron-job.webp', width: 1500, height: 891 }"
        :phone="{ src: '/features/cron-job-390.webp', width: 780, height: 1560 }"
        alt="One job in Buggregator: the token of stock-sync expired, all runs since 05:30 failed"
        address="127.0.0.1:8000/sentry/crons/stock-sync"
      />
    </FeatureSection>

    <FeatureSetupSteps
      start-title="Start Buggregator with a database file"
      start-text="The default database lives in memory. A file keeps the jobs and their runs over a restart."
      :ports="[8000]"
      :env="{ DATABASE_DSN: '/data/buggregator.db' }"
      volume="./data:/data"
      binary-args="-db buggregator.db"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/crons.html', label: 'Cron monitoring in the documentation' }"
    />

    <FeatureSection title="What it does not do">
      <ul class="cron-page__limits">
        <li v-for="limit in LIMITS" :key="limit.title"><b>{{ limit.title }}</b>{{ limit.text }}</li>
      </ul>
    </FeatureSection>

    <FeatureRelated
      :links="[
        { feature: 'sentry', text: 'The error behind a failed run' },
        { feature: 'queues', text: 'Every attempt of a job, with the waits between' },
        { feature: 'logs', text: 'What the job wrote while it ran' },
        { feature: 'email', text: 'The invoices it sent, before anybody gets them' },
      ]"
    />
  </div>
</template>

<style scoped>
/* The colours of the app (its _cron-tokens.scss, dark). */
.cron-page {
  --cron-ok: #4ade80;
  --cron-err: #f87171;
  --cron-miss: #fbbf24;
  --cron-run: #60a5fa;
  --cron-wait: #aab0ba;
}

.cron-page__shot-title {
  margin: 36px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

/* Setup and this are one ground: no double gap between them. */
.cron-page :deep(#setup) {
  padding-bottom: 0;
}

.cron-page__limits {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px 36px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cron-page__limits li {
  padding-top: 16px;
  border-top: 1px solid theme('colors.landing-border-hover');
  font-size: 15px;
  line-height: 1.55;
  color: theme('colors.on-dark.secondary');
}

.cron-page__limits b {
  display: block;
  font-weight: 600;
  color: #fff;
}

@media (max-width: 899px) {
  .cron-page__limits {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
