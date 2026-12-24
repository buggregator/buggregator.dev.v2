<script setup lang="ts">
// A window with its address: the shop, Buggregator, a real screen.
defineProps<{ address: string }>()
</script>

<template>
  <div class="frame">
    <div class="frame-bar">
      <span class="home-window__address">{{ address }}</span>
      <b v-if="$slots.name"><slot name="name" /></b>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.home-window__address {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
