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
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--bg);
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
  background: theme('colors.ok.DEFAULT');
}

.color-log--red::before {
  background: theme('colors.err.DEFAULT');
}
</style>
