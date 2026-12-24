<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import CodeWords from '~/components/ui/CodeWords.vue'

// The audit log (a real screen) and the counters for Prometheus (real lines of
// a stand with made-up events, #12160).
const COUNTERS = [
  { project: 'payments', type: 'monolog', count: 212 },
  { project: 'staging', type: 'sentry', count: 64 },
  { project: 'shop', type: 'monolog', count: 58 },
  { project: 'shop', type: 'smtp', count: 38 },
  { project: 'staging', type: 'monolog', count: 29 },
  { project: 'storefront', type: 'sentry', count: 18 },
  { project: 'staging', type: 'smtp', count: 12 },
]
const COLORS: Record<string, string> = { monolog: 'var(--event-monolog)', sentry: 'var(--event-sentry)', smtp: 'var(--event-smtp)' }
const most = Math.max(...COUNTERS.map(c => c.count))
</script>

<template>
  <div class="answers">
    <div>
      <h3>Who cleared the events?</h3>
      <p>The audit log says who signed in, who was refused, who cleared or deleted what. It keeps 90 days. Name the admins who may read it; with none named, every signed-in person can.</p>
      <AppShot
        :wide="{ src: '/features/teams-audit.webp', width: 1440, height: 460 }"
        :phone="{ src: '/features/teams-audit-390.webp', width: 780, height: 1560 }"
        alt="The audit log of Buggregator: Tom cleared events of the shop, Ida changed her theme, Eve was refused"
        address="bugs.northwind.example/audit"
      />
    </div>
    <!-- The beetles of the blue ground never stand under text. -->
    <div class="answers__panel" data-theme="dark">
      <h3>Which app is so loud?</h3>
      <p><CodeWords text="With `METRICS_ENABLED=true` Prometheus reads `/metrics`: events by project and type, HTTP requests, webhook calls. Counters only, no content." /></p>
      <p class="answers__name"><CodeWords text="`buggregator_events_received_total`" /></p>
      <ul>
        <li v-for="c in COUNTERS" :key="`${c.project} ${c.type}`">
          <span>{project="{{ c.project }}", type="{{ c.type }}"}</span><b>{{ c.count }}</b>
          <i aria-hidden="true"><i :style="{ width: `${c.count / most * 100}%`, background: COLORS[c.type] }" /></i>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.answers {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 36px;
  align-items: start;
}

.answers__panel {
  padding: 22px 24px 24px;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
  color: var(--text);
}

.answers h3 {
  margin-bottom: 6px;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.35;
}

.answers p {
  margin-bottom: 16px;
  font-size: 16px;
  line-height: 1.55;
  color: theme('colors.on-dark.secondary');
}

.answers .answers__name {
  margin-bottom: 8px;
}

.answers ul {
  margin: 0;
  padding: 8px 0;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  list-style: none;
}

.answers li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 44px;
  gap: 4px 12px;
  align-items: center;
  padding: 7px 16px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.answers li b {
  font-weight: 500;
  text-align: right;
  color: var(--text);
}

.answers li > i {
  grid-column: 1 / -1;
  overflow: hidden;
  height: 6px;
  border-radius: 3px;
  background: var(--surface-2);
}

.answers li > i > i {
  display: block;
  height: 100%;
  border-radius: 3px;
}

@media (max-width: 999px) {
  .answers {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
