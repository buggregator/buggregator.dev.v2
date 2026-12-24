<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'

// What the visitor changes: orders on the page, the time of a query, and
// whether the customers come one by one or all at once.
const orders = defineModel<number>('orders', { required: true })
const queryMs = defineModel<number>('queryMs', { required: true })
const isEager = defineModel<boolean>('isEager', { required: true })

const MAX_ORDERS = 200
const QUERY_TIMES = [{ value: 0.3, label: '0.3 ms, own laptop' }, { value: 2.1, label: '2.1 ms, other server' }]
const LOADINGS = [{ value: false, label: 'One by one' }, { value: true, label: 'All at once' }]
const rangeId = useId()
</script>

<template>
  <div class="controls">
    <div class="controls__orders">
      <label :for="rangeId">Orders on the page <b>{{ orders }}</b></label>
      <input
        :id="rangeId"
        v-model.number="orders"
        type="range"
        min="1"
        :max="MAX_ORDERS"
        autocomplete="off"
        :aria-valuetext="orders === 1 ? '1 order' : `${orders} orders`"
      >
    </div>
    <div>
      <span class="controls__label" aria-hidden="true">A query takes</span>
      <SegmentedButtons v-model="queryMs" class="controls__buttons" :options="QUERY_TIMES" label="A query takes" tone="app" />
    </div>
    <div>
      <span class="controls__label" aria-hidden="true">Customers are loaded</span>
      <SegmentedButtons v-model="isEager" class="controls__buttons" :options="LOADINGS" label="Customers are loaded" tone="app" />
    </div>
  </div>
</template>

<style scoped>
.controls {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) auto auto;
  gap: 12px 32px;
  align-items: end;
  padding: 14px 20px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.controls label,
.controls__label {
  display: block;
  margin-bottom: 6px;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-2);
}

.controls label b {
  margin-left: 6px;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

@media (min-width: 768px) {
  .controls__buttons :deep(button) {
    min-height: 36px;
  }
}

.controls input {
  display: block;
  width: 100%;
  height: 40px;
  margin: 0;
  appearance: none;
  background: none;
  cursor: pointer;
}

.controls input:focus-visible {
  border-radius: 4px;
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

/* Two rules each: a browser drops a rule with a selector it does not know. */
.controls input::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: var(--line-strong);
}

.controls input::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: var(--line-strong);
}

.controls input::-webkit-slider-thumb {
  width: 22px;
  height: 22px;
  margin-top: -8px;
  appearance: none;
  border: 3px solid var(--surface-2);
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
}

.controls input::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border: 3px solid var(--surface-2);
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
}

@media (max-width: 1199px) {
  .controls {
    gap: 12px 18px;
  }
}

@media (max-width: 999px) {
  .controls {
    grid-template-columns: auto auto;
    justify-content: start;
  }

  .controls__orders {
    grid-column: 1 / -1;
  }
}

@media (max-width: 767px) {
  .controls input {
    height: 44px;
  }
}

@media (max-width: 639px) {
  .controls {
    grid-template-columns: minmax(0, 1fr);
    justify-content: stretch;
    padding: 12px 14px;
  }

  .controls__buttons {
    display: flex;
  }

  .controls__buttons :deep(button) {
    flex: 1;
    padding: 0 6px;
  }
}
</style>
