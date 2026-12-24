<script setup lang="ts">
// Initials of a person on their colour; the name stands beside it.
defineProps<{ initials: string, color: string }>()
</script>

<template>
  <span class="team-avatar" :style="{ background: color }" aria-hidden="true">{{ initials }}</span>
</template>

<style scoped>
.team-avatar {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--avatar-size, 28px);
  height: var(--avatar-size, 28px);
  border-radius: 50%;
  font-size: var(--avatar-text, 11px);
  font-weight: 600;
  line-height: 1;
  color: #fff;
}
</style>
