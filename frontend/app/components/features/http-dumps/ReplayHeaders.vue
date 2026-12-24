<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { WEBHOOK } from '~/data/http-dumps-demo'

// The headers of the replay and the verdict on its signature: a word, a sign
// and a colour, never the colour alone.
const props = defineProps<{ hasSignature: boolean, fits: boolean }>()

const verdict = computed(() => {
  if (!props.hasSignature) return { state: 'removed', icon: 'times', text: 'removed' } as const
  return props.fits
    ? { state: 'fits', icon: 'check', text: 'fits the body' } as const
    : { state: 'broken', icon: 'alert', text: 'does not fit' } as const
})
</script>

<template>
  <ul class="replay-headers">
    <li><span>Content-Type</span><code>application/json</code></li>
    <li><span>User-Agent</span><code>Payments-Webhooks/1.0</code></li>
    <li :class="`replay-headers__signature--${verdict.state}`">
      <component :is="hasSignature ? 'span' : 'del'">X-Signature</component>
      <component :is="hasSignature ? 'code' : 'del'" class="replay-headers__value">{{ WEBHOOK.signature }}</component>
      <b><FeatureIcon :name="verdict.icon" />{{ verdict.text }}</b>
    </li>
  </ul>
</template>

<style scoped>
.replay-headers {
  margin: 0;
  padding: 6px 18px 0;
  list-style: none;
}

.replay-headers li {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  min-height: 34px;
  margin: 0 -8px;
  padding: 0 8px;
  border-bottom: 1px solid var(--surface-2);
  border-radius: 6px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: var(--text-3);
}

.replay-headers code,
.replay-headers__value {
  overflow: hidden;
  font: inherit;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.replay-headers code {
  color: var(--text);
}

.replay-headers b {
  display: flex;
  gap: 6px;
  align-items: center;
  font-family: "DM Sans", sans-serif;
  font-weight: 600;
  color: theme('colors.warn.DEFAULT');
}

.replay-headers .replay-headers__signature--fits b {
  color: theme('colors.ok.DEFAULT');
}

.replay-headers .replay-headers__signature--broken {
  border-color: transparent;
  background: var(--warn-bg);
}

@media (max-width: 767px) {
  .replay-headers {
    padding: 6px 14px 0;
  }

  .replay-headers li {
    grid-template-columns: 92px minmax(0, 1fr) auto;
    gap: 8px;
    font-size: 12px;
  }
}
</style>
