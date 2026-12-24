<script setup lang="ts">
import type { TraceFilters } from './trace'

// The order of the list, two plain buttons in its head.
const model = defineModel<TraceFilters['sort']>({ required: true })
const ORDERS = [{ value: 'duration', label: 'Slowest first' }, { value: 'recent', label: 'Newest first' }] as const
</script>

<template>
  <div class="trace-sort" role="group" aria-label="Sort">
    <button v-for="order in ORDERS" :key="order.value" type="button" :aria-pressed="model === order.value" @click="model = order.value">
      {{ order.label }}
    </button>
  </div>
</template>

<style scoped>
.trace-sort {
  display: flex;
  gap: 4px;
}

.trace-sort button {
  min-height: 32px;
  padding: 0 8px;
  border-radius: 6px;
  color: #aab2bf;
}

.trace-sort button:hover {
  background: #273244;
  color: #fff;
}

.trace-sort button[aria-pressed="true"] {
  font-weight: 600;
  color: #fff;
}

.trace-sort button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

@media (max-width: 767px) {
  .trace-sort button {
    min-height: 44px;
  }
}
</style>
