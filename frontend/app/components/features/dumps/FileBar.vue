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
  border-bottom: 1px solid #374151;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 38px;
  color: #c3cad5;
}

.file-bar b {
  font-weight: 500;
  color: #fff;
}
</style>
