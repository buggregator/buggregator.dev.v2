<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// A checkbox as a row: what it is and, under it, the setting it stands for.
defineProps<{ title: string, text: string, isCode?: boolean }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="check-row" :class="{ 'check-row--on': model }">
    <input v-model="model" type="checkbox" class="sr-only">
    <span class="check-row__box" aria-hidden="true"><FeatureIcon name="check" /></span>
    <span><span :class="{ 'check-row__code': isCode }">{{ title }}</span><small>{{ text }}</small></span>
  </label>
</template>

<style scoped>
.check-row {
  position: relative;
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 48px;
  margin-bottom: 8px;
  padding: 8px 14px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  font-size: 14px;
  line-height: 1.6;
  cursor: pointer;
}

.check-row:hover {
  border-color: theme('colors.landing-border-hover');
  background: theme('colors.landing-elevated');
}

.check-row--on,
.check-row--on:hover {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.check-row:has(:focus-visible) {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.check-row__box {
  --icon-size: 14px;

  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  border: 2px solid #6b7280;
  border-radius: 5px;
}

.check-row__box > * {
  opacity: 0;
}

.check-row--on .check-row__box {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.strong');
}

.check-row--on .check-row__box > * {
  opacity: 1;
}

.check-row__code {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.check-row small {
  display: block;
  font-size: 12px;
  color: theme('colors.on-dark.secondary');
  overflow-wrap: anywhere;
}
</style>
