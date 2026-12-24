<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The path of the picked value, to copy.
defineProps<{ title: string, code: string }>()
const { copied, copy } = useClipboardCopy()
</script>

<template>
  <div class="path-result">
    <h3>{{ title }}<button type="button" :aria-label="copied ? 'Copied' : `Copy the path: ${title}`" @click="copy(code)"><FeatureIcon :name="copied ? 'check' : 'copy'" />{{ copied ? 'Copied' : 'Copy' }}</button></h3>
    <pre>{{ code }}</pre>
  </div>
</template>

<style scoped>
.path-result h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.path-result button {
  --icon-size: 15px;

  display: inline-flex;
  gap: 6px;
  align-items: center;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  font-size: 13px;
  color: theme('colors.code.text');
}

.path-result button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.path-result button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.path-result pre {
  min-height: 52px;
  margin: 0;
  padding: 14px 16px;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

@media (max-width: 767px) {
  .path-result button {
    min-height: 44px;
  }
}
</style>
