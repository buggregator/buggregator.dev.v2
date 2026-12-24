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
  border-radius: 6px;
  font-family: var(--font-mono);
  font-weight: 500;
}

.status--2 { color: var(--ok); background: var(--ok-bg); box-shadow: inset 0 0 0 1px var(--ok-line); }
.status--4 { color: var(--warn); background: var(--warn-bg); box-shadow: inset 0 0 0 1px var(--warn-line); }
.status--5 { color: var(--err); background: var(--err-bg); box-shadow: inset 0 0 0 1px var(--err-line); }
</style>
