<script setup lang="ts">
// An HTTP status in the colour of its class.
defineProps<{ status: number }>()
</script>

<template>
  <b class="status" :class="`status--${Math.floor(status / 100)}`">{{ status }}</b>
</template>

<style scoped>
.status {
  align-self: start;
  padding: 0 7px;
  border-radius: 5px;
  font-family: "JetBrains Mono", monospace;
  font-weight: 600;
}

.status--2 { background: rgba(74, 222, 128, 0.15); color: #86efac; }
.status--4 { background: rgba(251, 191, 36, 0.15); color: #fcd34d; }
.status--5 { background: rgba(251, 113, 133, 0.15); color: #fda4af; }
</style>
