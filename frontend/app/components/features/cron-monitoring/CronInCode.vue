<script setup lang="ts">
import CronStatus from '~/components/features/cron-monitoring/CronStatus.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import type { CronState } from '~/shared/lib/cron/night'

// What a job sends, next to the runs it leaves. The shell samples ran against
// server 2.23.0 (#12113), Laravel and Python are those of the docs.
const REPORTS: CodeTab[] = [
  {
    id: 'ping',
    label: 'Ping URL',
    lang: 'sh',
    code: `B=http://127.0.0.1:8000/ping/backup

curl -fsS "$B/start?schedule=0+2+*+*+*&tz=Europe/Berlin&margin=5"

if ./backup.sh > out.log 2>&1; then
  curl -fsS --data-binary @out.log "$B"
else
  curl -fsS --data-binary @out.log "$B/fail"
fi`,
  },
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'php',
    code: `// The Sentry SDK, with its DSN pointed at Buggregator
$schedule->command('report:nightly')
    ->dailyAt('03:00')
    ->sentryMonitor();`,
  },
  {
    id: 'python',
    label: 'Python',
    lang: 'python',
    code: `from sentry_sdk.crons import monitor

@monitor(monitor_slug='nightly-report', monitor_config={
    'schedule': {'type': 'crontab', 'value': '0 3 * * *'},
    'timezone': 'Europe/Berlin',
    'checkin_margin': 5,
    'max_runtime': 30,
})
def nightly_report():
    ...`,
  },
  {
    id: 'sentry-url',
    label: 'Sentry cron URL',
    lang: 'sh',
    code: `# Sentry's cron address, for a script without an SDK.
# It sends no schedule here, so a missed run is not noticed.
U=http://127.0.0.1:8000/api/1/cron/nightly-report/sentry

ID=$(curl -s "$U/?status=in_progress" | jq -r .id)
./report.sh && ST=ok || ST=error
curl -s "$U/?status=$ST&check_in_id=$ID"`,
  },
]

const HISTORY: Array<{ at: string, state: CronState, took: string, note: string }> = [
  { at: '24 Dec 02:00', state: 'missed', took: '—', note: 'No check-in by 02:05' },
  { at: '23 Dec 02:00', state: 'ok', took: '11m 24s', note: 'upload: s3 ok' },
  { at: '22 Dec 02:00', state: 'ok', took: '10m 51s', note: 'upload: s3 ok' },
  { at: '21 Dec 02:00', state: 'failed', took: '2m 08s', note: 'upload: no space left on device' },
  { at: '20 Dec 02:00', state: 'ok', took: '11m 02s', note: 'upload: s3 ok' },
]
</script>

<template>
  <div class="cron-code">
    <div>
      <h3>Your job says</h3>
      <CodeTabs :tabs="REPORTS" label="Ways to report a run" />
      <p class="cron-code__note">What you send with the last ping is kept as the output of the run, up to 10 KB.</p>
    </div>
    <div>
      <h3>Buggregator shows</h3>
      <div class="cron-code__history">
        <p><b>backup</b><span>0 2 * * *, Europe/Berlin</span></p>
        <ul>
          <li v-for="run in HISTORY" :key="run.at">
            <code>{{ run.at }}</code>
            <CronStatus :state="run.state" />
            <code>{{ run.took }}</code>
            <span>{{ run.note }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cron-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 36px;
}

.cron-code h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.cron-code__note {
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.cron-code__history {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.cron-code__history > p {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-size: 13.5px;
  color: theme('colors.on-dark.secondary');
}

.cron-code__history > p b {
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  color: var(--text);
}

.cron-code__history ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.cron-code__history li {
  --icon-size: 15px;

  display: grid;
  grid-template-columns: 104px 104px 70px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
  padding: 11px 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.cron-code__history li + li {
  border-top: 1px solid theme('colors.landing-border-subtle');
}

.cron-code__history li > span {
  overflow-wrap: anywhere;
}

.cron-code__history code {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: theme('colors.code.text');
}

@media (max-width: 899px) {
  .cron-code {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .cron-code__history li {
    grid-template-columns: 96px 1fr auto;
    row-gap: 2px;
  }

  .cron-code__history li > span {
    grid-column: 1 / -1;
  }
}
</style>
