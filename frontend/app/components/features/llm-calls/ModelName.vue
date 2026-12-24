<script setup lang="ts">
import type { ProviderId } from '~/data/llm-calls-demo'

// A model with the shape the app gives its provider.
defineProps<{ provider: ProviderId, model: string }>()
</script>

<template>
  <span class="model-name">
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <circle v-if="provider === 'openai'" cx="6" cy="6" r="4.6" />
      <path v-else-if="provider === 'anthropic'" d="M6 1.4 10.8 10H1.2z" />
      <path v-else-if="provider === 'gemini'" d="M6 1 11 6 6 11 1 6z" />
      <rect v-else x="1.6" y="1.6" width="8.8" height="8.8" rx="1" />
    </svg>{{ model }}
  </span>
</template>

<style scoped>
.model-name {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  white-space: nowrap;
}

.model-name svg {
  flex: none;
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linejoin: round;
}
</style>
