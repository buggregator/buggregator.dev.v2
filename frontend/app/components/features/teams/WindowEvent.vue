<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { EVENT_ID } from './story'

// The page of the error, the same for everybody who opens its address.
defineProps<{ isSharing?: boolean }>()
</script>

<template>
  <div class="window-event">
    <div class="window-event__path">
      Sentry / <b>{{ EVENT_ID }}</b>
      <span class="window-event__link" :class="{ 'is-hot': isSharing }"><FeatureIcon name="copy" />Link</span>
    </div>
    <div class="window-event__page">
      <p class="window-event__tags"><span>ERROR</span><span>PHP</span><span>POST /api/checkout</span></p>
      <p class="window-event__title">App\Payment\PaymentTimeout</p>
      <p class="window-event__text">No answer from payments after 5.00 s</p>
      <div class="window-event__file">
        <p>src/Payment/PaymentClient.php</p>
        <code>16  throw new PaymentTimeout('No answer …');</code>
      </div>
    </div>
  </div>
</template>

<style scoped>
.window-event {
  min-width: 0;
  overflow: hidden;
}

.window-event__path {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-bottom: 1px solid var(--w-line);
  font-size: 13px;
  color: var(--w-muted);
}

.window-event__path b {
  font-weight: 600;
  color: var(--w-text);
}

.window-event__link {
  --icon-size: 14px;

  display: flex;
  gap: 6px;
  align-items: center;
  margin-left: auto;
  padding: 4px 9px;
  border: 1px solid var(--w-line);
  border-radius: 6px;
  font-size: 12px;
  color: var(--w-text);
}

.window-event__link.is-hot {
  border-color: var(--action);
  background: var(--action);
  color: var(--on-action);
}

.window-event__page {
  padding: 16px 16px 0;
}

.window-event__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.window-event__tags span {
  padding: 0 7px;
  border-radius: 4px;
  background: var(--w-bar);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  color: var(--w-muted);
}

.window-event__tags span:first-child {
  background: var(--w-error-bg);
  color: var(--w-error-text);
}

.window-event__title {
  margin: 12px 0 8px;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.35;
}

.window-event__text {
  padding: 8px 11px;
  border-radius: 6px;
  background: var(--w-bar);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.5;
}

.window-event__file {
  overflow: hidden;
  margin-top: 14px;
  border: 1px solid var(--w-line);
  border-radius: 8px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
}

.window-event__file p {
  padding: 8px 12px;
  line-height: 1.5;
  color: var(--w-link);
}

.window-event__file code {
  display: block;
  padding: 0 12px;
  border: solid var(--code-bg);
  border-width: 8px 0;
  background: var(--err-bg);
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre-wrap;
  color: var(--text);
}

@media (max-width: 767px) {
  .window-event__title {
    font-size: 16px;
  }
}
</style>
