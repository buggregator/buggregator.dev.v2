<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import AppShot from '~/components/features/page/AppShot.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import { SELF_CONFIG } from '~/data/webhooks-code'

// Real screens of 2.23.0: Buggregator called by its own webhook, and the counters.
const COUNTERS = { src: '/features/webhooks-metrics.webp', width: 446, height: 164 }
</script>

<template>
  <div class="hook-screens">
    <AppShot
      :wide="{ src: '/features/webhooks-dump.webp', width: 1440, height: 900 }"
      :phone="{ src: '/features/webhooks-dump-390.webp', width: 780, height: 1560 }"
      alt="An HTTP dump in Buggregator: the body of a webhook call, a Sentry error of order NW-20418"
      address="127.0.0.1:8000/http-dump"
    />
    <div>
      <CodeTabs :tabs="[SELF_CONFIG]" label="Configuration" />
      <!-- Both notes on a ground: the beetles of the blue block never stand under text. -->
      <div class="hook-screens__warning" data-theme="dark">
        <FeatureIcon name="alert" />
        <p>Not with <code>"*"</code><span>The dump is an event too, so it would call itself again and again.</span></p>
      </div>
      <AppShot :wide="COUNTERS" :phone="COUNTERS" alt="The Metrics page of Buggregator counts webhook calls: 6 sent, 0 failed" address="127.0.0.1:8000/metrics" />
      <p class="hook-screens__note" data-theme="dark"><CodeWords text="With `metrics.enabled: true` the server counts its calls. Prometheus also gets the dropped ones." /></p>
    </div>
  </div>
</template>

<style scoped>
.hook-screens {
  display: grid;
  grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
  gap: 24px;
  align-items: start;
}

.hook-screens__warning,
.hook-screens__note {
  padding: 14px 16px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--line);
  color: var(--text);
}

.hook-screens__warning {
  --icon-size: 20px;

  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 10px;
  margin: 16px 0;
  font-size: 15px;
  line-height: 1.5;
}

.hook-screens__warning :deep(.feature-icon) {
  color: theme('colors.warn.DEFAULT');
}

.hook-screens__warning code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
}

.hook-screens__warning p > span {
  display: block;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.hook-screens__note {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .hook-screens {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
