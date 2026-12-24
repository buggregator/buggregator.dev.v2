<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// A small label on a call, as in the app: «retry of #2», «error 503», «length».
defineProps<{ tone?: 'error' | 'warning' }>()
</script>

<template>
  <span class="call-label" :class="tone && `call-label--${tone}`"><FeatureIcon v-if="tone === 'error'" name="alert" /><slot /></span>
</template>

<style scoped>
.call-label {
  --icon-size: 13px;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  border: 1px solid var(--a-tag-line);
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  color: var(--a-muted);
}

.call-label--error {
  border-color: var(--a-error-line);
  background: var(--a-error-bg);
  color: var(--a-error);
}

.call-label--warning {
  border-color: var(--warn-line);
  background: var(--warn-bg);
  color: var(--warn);
}
</style>
