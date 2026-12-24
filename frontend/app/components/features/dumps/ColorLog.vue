<script setup lang="ts">
// ray('…')->red(): a value with its mark.
defineProps<{ text: string, color: 'red' | 'green' }>()
</script>

<template>
  <div class="color-log" :class="`color-log--${color}`">{{ text }}</div>
</template>

<style scoped>
.color-log {
  padding: 10px 14px;
  border: 1px solid #374151;
  border-radius: 5px;
  background: #111827;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
}

.color-log + .color-log {
  margin-top: 8px;
}

.color-log::before {
  content: "";
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 9px;
  border-radius: 50%;
  background: #4ade80;
}

.color-log--red::before {
  background: #fb7185;
}
</style>
