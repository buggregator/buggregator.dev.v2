<script setup lang="ts">
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'

// The shared switch without its box, for a row of them or a line of a console.
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <div class="plain-switch"><FeatureSwitch v-model="model"><slot /></FeatureSwitch></div>
</template>

<style scoped>
.plain-switch {
  display: inline-flex;
}

.plain-switch :deep(button[role="switch"][aria-checked]) {
  gap: 8px;
  min-height: 32px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  font: inherit;
  color: var(--text-2);
}

.plain-switch :deep(button[role="switch"][aria-checked]:hover) {
  color: var(--text);
}

@media (max-width: 767px) {
  .plain-switch :deep(button[role="switch"][aria-checked]) {
    min-height: 44px;
  }
}
</style>
