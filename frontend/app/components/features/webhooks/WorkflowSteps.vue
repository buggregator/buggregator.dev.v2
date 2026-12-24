<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { WEBHOOK_ICONS } from '~/components/features/webhooks/webhook-icons'

// The three nodes of the n8n workflow. `failed`: the call does not get past the first.
defineProps<{ state: 'idle' | 'passed' | 'failed' }>()
</script>

<template>
  <div class="workflow" :class="`workflow--${state}`">
    <span><FeatureIcon name="webhook" />Webhook</span><i />
    <span><FeatureIcon name="key" />Secret fits</span><i />
    <span><FeatureIcon :svg="WEBHOOK_ICONS.chat" />Chat</span>
  </div>
</template>

<style scoped>
.workflow {
  --icon-size: 15px;

  display: flex;
  align-items: center;
  margin: 11px 0;
}

.workflow span:not(.feature-icon) {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 9px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-surface');
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

.workflow i {
  flex: 1;
  min-width: 8px;
  height: 2px;
  background: theme('colors.landing-border-hover');
}

.workflow--passed span:not(.feature-icon) {
  border-color: var(--ok-line);
  background: var(--ok-bg);
  color: var(--text);
}

.workflow--passed :deep(.feature-icon) { color: theme('colors.ok.DEFAULT'); }
.workflow--passed i { background: var(--ok-line); }

.workflow--failed span:first-child:not(.feature-icon) {
  border-color: theme('colors.err.DEFAULT');
  background: var(--err-bg);
  color: var(--text);
}

.workflow--failed span:first-child :deep(.feature-icon) { color: theme('colors.err.DEFAULT'); }

@media (max-width: 767px) {
  .workflow span:not(.feature-icon) {
    padding: 6px 7px;
  }
}
</style>
