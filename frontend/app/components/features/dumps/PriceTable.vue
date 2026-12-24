<script setup lang="ts">
import { ORDER, PRICES } from '~/data/dumps-demo'

// ray()->table(): the prices of the order.
</script>

<template>
  <div>
    <p class="price-table__label">{{ ORDER.number }}</p>
    <div class="price-table">
      <table>
        <thead><tr><th scope="col">Key</th><th scope="col">Value</th></tr></thead>
        <tbody><tr v-for="[key, value] in PRICES" :key="key"><td>{{ key }}</td><td>{{ value }}</td></tr></tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.price-table__label {
  margin-bottom: 6px;
  font-size: 13px;
  color: var(--text-2);
}

.price-table {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--bg);
}

.price-table table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.price-table th,
.price-table td {
  padding: 6px 12px;
  text-align: left;
}

.price-table th {
  background: var(--code-bg);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-3);
}

.price-table td {
  border-top: 1px solid var(--surface-2);
}

.price-table td:last-child {
  font-family: "JetBrains Mono", monospace;
}
</style>
