<script setup lang="ts" generic="T extends string | number | boolean">
// Two or three buttons, one is on: iPhone / Android, Locked / Short / Full.
// The picker of the install box (SegmentedPicker) is a row on code background.
defineProps<{
  // `count`: a number after the label, quieter than it.
  options: ReadonlyArray<{ value: T, label: string, count?: number }>
  // Accessible name of the group.
  label: string
  size?: 'small'
  // `app`: in the colours of the app, for a drawn screen of it.
  tone?: 'app'
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segments" :class="{ 'segments--small': size === 'small', 'segments--app': tone === 'app' }" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="String(option.value)"
      type="button"
      class="segments__button"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}<span v-if="option.count !== undefined" class="segments__count">{{ ` ${option.count}` }}</span>
    </button>
  </div>
</template>

<style scoped>
.segments {
  display: inline-flex;
  gap: 2px;
  max-width: 100%;
  padding: 2px;
  overflow-x: auto;
  scrollbar-width: none;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
}

.segments__button {
  flex: none;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
  transition: background-color 150ms ease, color 150ms ease;
}

.segments--small .segments__button {
  min-height: 28px;
  padding: 0 9px;
  font-size: 12px;
}

.segments__button:hover {
  color: #fff;
  background: theme('colors.landing-surface');
}

.segments__button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.segments__button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.segments__count {
  font-weight: 500;
}

.segments--app .segments__count {
  color: #aab2bf;
}

.segments--app [aria-pressed="true"] .segments__count {
  color: #dbeafe;
}

.segments--app {
  border-color: #374151;
  background: #111827;
}

.segments--app .segments__button {
  color: #c3cad5;
}

.segments--app .segments__button:hover {
  background: #273244;
}

.segments--app .segments__button[aria-pressed="true"] {
  background: #1c3354;
  color: #fff;
}

@media (max-width: 767px) {
  .segments__button,
  .segments--small .segments__button {
    min-height: 44px;
  }

  .segments--small .segments__button {
    padding: 0 11px;
  }
}
</style>
