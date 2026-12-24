<script setup lang="ts">
import { SOURCE_LABELS, type TraceSource } from './trace'

defineProps<{ source: TraceSource }>()
</script>

<template>
  <span class="source-tag">{{ SOURCE_LABELS[source] }}</span>
</template>

<style scoped>
.source-tag {
  display: inline-block;
  flex: none;
  padding: 0 5px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 17px;
  white-space: nowrap;
  color: var(--text-2);
}
</style>
