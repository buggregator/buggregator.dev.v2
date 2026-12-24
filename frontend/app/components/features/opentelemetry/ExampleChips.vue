<script setup lang="ts">
// Ready examples to try, one tap each. The one that is on is marked.
defineProps<{
  examples: ReadonlyArray<{ label: string }>
  // Index of the example that is on, -1 for none.
  current: number
  label: string
  // In the colours of the app, for the bar of a drawn screen.
  isApp?: boolean
}>()
const emit = defineEmits<{ pick: [index: number] }>()

const row = ref<HTMLElement | null>(null)
defineExpose({ focusFirst: () => row.value?.querySelector('button')?.focus({ preventScroll: true }) })
</script>

<template>
  <div ref="row" class="chips" :class="{ 'chips--app': isApp }" role="group" :aria-label="label">
    <span v-if="isApp" aria-hidden="true">{{ label }}</span>
    <button v-for="(example, i) in examples" :key="example.label" type="button" :aria-pressed="i === current" @click="emit('pick', i)">
      {{ example.label }}
    </button>
  </div>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.chips--app {
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 14px;
  color: var(--text-2);
}

.chips button {
  flex: none;
  min-height: 34px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-surface');
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text-2);
}

.chips--app button {
  border-color: var(--line-strong);
  background: var(--surface);
}

.chips button:hover {
  background: var(--surface-2);
  color: var(--text);
}

.chips button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: var(--info-bg);
  font-weight: 600;
  color: var(--text);
}

.chips button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

@media (max-width: 767px) {
  .chips button {
    min-height: 44px;
  }
}

/* One row to swipe; the padding leaves room for the focus ring. */
@media (max-width: 599px) {
  .chips {
    flex-wrap: nowrap;
    margin: 0 -4px;
    padding: 4px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .chips--app {
    margin: 0;
    padding: 12px 14px;
  }

  .chips > span {
    display: none;
  }
}
</style>
