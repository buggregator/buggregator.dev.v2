<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'
import type { SiteIconName } from '~/data/feature-icons'

// One address to change, and where each kind of data shows up. The samples
// were run against server 2.23.0 (#12109), Laravel in #12139.
const DSN = 'http://sentry@127.0.0.1:8000/1'

const SAMPLES: CodeTab[] = [
  { id: 'laravel', label: 'Laravel', lang: 'env', code: `# .env
SENTRY_LARAVEL_DSN=${DSN}
SENTRY_TRACES_SAMPLE_RATE=1.0` },
  { id: 'php', label: 'PHP', lang: 'php', code: `\\Sentry\\init([
    'dsn' => '${DSN}',
    'traces_sample_rate' => 1.0,
]);` },
  { id: 'js', label: 'JavaScript', lang: 'js', code: `Sentry.init({
  dsn: '${DSN}',
  tracesSampleRate: 1.0,
  enableLogs: true,
})` },
  { id: 'python', label: 'Python', lang: 'python', code: `sentry_sdk.init(
    dsn="${DSN}",
    traces_sample_rate=1.0,
)` },
  { id: 'go', label: 'Go', lang: 'go', code: `sentry.Init(sentry.ClientOptions{
    Dsn:              "${DSN}",
    EnableTracing:    true,
    TracesSampleRate: 1.0,
})` },
  { id: 'feedback', label: 'Feedback', lang: 'js', code: `const eventId = Sentry.captureException(error)

Sentry.captureFeedback({
  name: 'Anna',
  email: 'anna@example.com',
  message: 'The page says the payment failed',
  associatedEventId: eventId,
})` },
]

// `sentry` is this page: its link leads to the real screens below.
const ARRIVALS: Array<{ icon: SiteIconName, text: string, feature: FeatureId }> = [
  { icon: 'sentry', text: 'Errors and messages', feature: 'sentry' },
  { icon: 'trace', text: 'Transactions and spans', feature: 'requestTimeline' },
  { icon: 'logs', text: 'Logs', feature: 'logs' },
  { icon: 'metrics', text: 'Metrics', feature: 'metrics' },
  { icon: 'sms', text: 'User feedback, on its error', feature: 'sentry' },
  { icon: 'clock', text: 'Check-ins of scheduled tasks', feature: 'cron' },
  { icon: 'profiler', text: 'Profiles of the PHP SDK', feature: 'profiler' },
]
const target = (feature: FeatureId) => feature === 'sentry' ? '#in-the-app' : FEATURE_PAGES[feature].to
</script>

<template>
  <div class="in-code">
    <div>
      <h3>Your app</h3>
      <CodeTabs :tabs="SAMPLES" label="Sentry SDK" />
    </div>
    <div>
      <h3>What arrives, and where you see it</h3>
      <ul>
        <li v-for="{ icon, text, feature } in ARRIVALS" :key="text">
          <FeatureIcon :name="icon" /><span>{{ text }}</span>
          <NuxtLink :to="target(feature)">{{ FEATURE_PAGES[feature].label }}</NuxtLink>
        </li>
      </ul>
      <p>
        Not stored: sessions, replays, attachments and minidumps, screenshots sent with feedback, and continuous profiles.
      </p>
    </div>
  </div>
</template>

<style scoped>
.in-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.in-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.in-code ul {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  list-style: none;
}

.in-code li {
  --icon-size: 20px;

  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  min-height: 46px;
  padding: 0 16px;
  border-top: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
  font-size: 15px;
  line-height: 1.6;
}

.in-code li:first-child {
  border-top: 0;
}

.in-code li .feature-icon {
  color: theme('colors.accent.DEFAULT');
}

.in-code a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: 4px;
  font-size: 14px;
  text-decoration: underline;
  color: theme('colors.accent.DEFAULT');
}

.in-code a:hover {
  color: theme('colors.accent.hover');
}

.in-code a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.in-code p {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
