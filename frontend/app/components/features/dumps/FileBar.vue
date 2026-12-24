<script setup lang="ts">
// The name of the open file over a piece of code.
defineProps<{ folder: string, file: string }>()
</script>

<template>
  <div class="file-bar">{{ folder }}<b>{{ file }}</b></div>
</template>

<style scoped>
.file-bar {
  padding: 0 16px;
  border-bottom: 1px solid var(--line);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 38px;
  color: var(--text-2);
}

.file-bar b {
  font-weight: 500;
  color: var(--text);
}
</style>
