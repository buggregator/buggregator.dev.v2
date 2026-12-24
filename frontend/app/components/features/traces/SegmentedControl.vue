<script setup lang="ts" generic="T extends string | number">
// One choice out of a few, as buttons in a row. `app`: in the app's colours.
defineProps<{
  options: ReadonlyArray<{ value: T, label: string }>
  label: string
  tone?: 'app'
}>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segments" :class="{ 'segments--app': tone === 'app' }" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="segments__item"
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
  max-width: 100%;
  padding: 2px;
  overflow-x: auto;
  scrollbar-width: none;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
}

.segments__item {
  flex: none;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

.segments__item:hover {
  background: theme('colors.landing-surface');
  color: #fff;
}

.segments__item[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.segments__item:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.segments--app {
  border-color: #374151;
  background: #111827;
}

.segments--app .segments__item {
  color: #c3cad5;
}

.segments--app .segments__item:hover {
  background: #273244;
}

.segments--app .segments__item[aria-pressed="true"] {
  background: #1c3354;
  color: #fff;
}

@media (max-width: 767px) {
  .segments__item {
    min-height: 44px;
  }
}

@media (max-width: 639px) {
  .segments__item {
    padding: 0 10px;
  }
}
</style>
