<script setup lang="ts" generic="T extends string | boolean">
// Two or three buttons, one is on: iPhone / Android, Locked / Short / Full.
// The picker of the install box (SegmentedPicker) is a row on code background.
defineProps<{
  options: ReadonlyArray<{ value: T, label: string }>
  // Accessible name of the group.
  label: string
  size?: 'small'
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segments" :class="{ 'segments--small': size === 'small' }" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="String(option.value)"
      type="button"
      class="segments__button"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.segments {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
}

.segments__button {
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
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
  outline-offset: 2px;
}

.segments__button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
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
