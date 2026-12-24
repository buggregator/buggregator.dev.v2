<script setup lang="ts">
// Names of the series; a square for bars, a dash for lines.
defineProps<{ items: Array<{ label: string, color: string }>, isLine: boolean }>()
</script>

<template>
  <span class="legend">
    <span v-for="item in items" :key="item.label"><i :class="{ 'is-line': isLine }" :style="{ background: item.color }" />{{ item.label }}</span>
    <slot />
  </span>
</template>

<style scoped>
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-height: 18px;
  margin-top: 4px;
  font-size: 12px;
  line-height: 18px;
  color: var(--text-2);
}

.legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 5px;
  border-radius: 2px;
  vertical-align: -1px;
}

.legend .is-line {
  height: 3px;
  vertical-align: 3px;
}
</style>
