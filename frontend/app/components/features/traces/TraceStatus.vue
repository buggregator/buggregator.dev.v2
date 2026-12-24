<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// Ok or failed: an icon with its word, or with the word for screen readers only.
defineProps<{ isFailed: boolean, word: string, isWordHidden?: boolean }>()
</script>

<template>
  <span class="trace-status" :class="{ 'trace-status--failed': isFailed }">
    <FeatureIcon :name="isFailed ? 'alert' : 'check'" /><span :class="{ 'sr-only': isWordHidden }">{{ word }}</span>
  </span>
</template>

<style scoped>
.trace-status {
  --icon-size: 14px;

  position: relative;
  display: inline-flex;
  gap: 4px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  color: theme('colors.ok.DEFAULT');
}

.trace-status--failed {
  color: theme('colors.err.DEFAULT');
}
</style>
