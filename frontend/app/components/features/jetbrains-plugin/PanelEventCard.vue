<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { FeatureIconName } from '~/data/feature-icons'
import { CAPTURED_LINE, THROW_LINE } from './ide-code'
import type { PanelEventKind } from './payment-run'

// One event in the panel, as the app's feed draws it.
defineProps<{ kind: PanelEventKind, time: string, waited: number }>()

const TYPES: Record<PanelEventKind, { label: string, icon: FeatureIconName, type: string }> = {
  dump: { label: 'VAR DUMP', icon: 'var-dump', type: 'dump' },
  timeout: { label: 'SENTRY', icon: 'sentry', type: 'sentry' },
  failedMail: { label: 'SMTP', icon: 'smtp', type: 'smtp' },
  captured: { label: 'MONOLOG', icon: 'logs', type: 'monolog' },
  thanksMail: { label: 'SMTP', icon: 'smtp', type: 'smtp' },
}
</script>

<template>
  <li class="event">
    <p class="event__meta">
      <span class="event__type" :class="`event__type--${TYPES[kind].type}`"><FeatureIcon :name="TYPES[kind].icon" />{{ TYPES[kind].label }}</span>
      <span>Shop</span><span>{{ time }}</span>
    </p>
    <div class="event__body">
      <template v-if="kind === 'dump'">
        <p class="event__place">src/Payment/PaymentClient.php:11</p>
        <pre><i>Order</i> {
  +id: <b>"NW-20418"</b>
  +lines: <i>array:3</i> […]
  +total: <i>Money</i> {84.50 EUR}
}</pre>
      </template>
      <template v-else-if="kind === 'timeout'">
        <p class="event__title">App\Payment\PaymentTimeout</p>
        <p class="event__text">No answer from payments after {{ waited.toFixed(2) }} s</p>
        <p class="event__place">src/Payment/PaymentClient.php:{{ THROW_LINE }}</p>
      </template>
      <p v-else-if="kind === 'captured'" class="event__text">{{ CAPTURED_LINE }}</p>
      <template v-else>
        <p class="event__title">{{ kind === 'thanksMail' ? 'Thank you for your order NW-20418' : 'Your payment did not go through' }}</p>
        <p class="event__text">to anna@example.com</p>
      </template>
    </div>
  </li>
</template>

<style scoped>
.event {
  padding: 10px 12px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.event__meta {
  --icon-size: 13px;

  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: center;
  margin-bottom: 8px;
  font-family: "JetBrains Mono", monospace;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 20px;
}

.event__meta > span {
  padding: 0 6px;
  border-radius: 4px;
  background: var(--line);
  color: var(--text-2);
}

.event__meta .event__type {
  display: flex;
  gap: 5px;
  align-items: center;
}

.event__meta .event__type--sentry {
  background: var(--err-bg);
  color: var(--err);
}

.event__meta .event__type--smtp {
  background: var(--warn-bg);
  color: var(--warn);
}

.event__meta .event__type--dump {
  background: var(--info-bg);
  color: var(--info);
}

.event__meta .event__type--monolog {
  background: var(--ok-bg);
  color: var(--ok);
}

.event__body {
  padding: 9px 11px;
  overflow-wrap: anywhere;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--bg-soft);
}

.event__title {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
  color: var(--text);
}

.event__text,
.event__place,
.event pre {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 1.6;
  color: var(--text-2);
}

.event__place {
  color: var(--link);
}

.event pre {
  margin: 0;
  white-space: pre-wrap;
  color: theme('colors.code.text');
}

.event pre i {
  font-style: normal;
  color: var(--link);
}

.event pre b {
  font-weight: 400;
  color: var(--code-str);
}
</style>
