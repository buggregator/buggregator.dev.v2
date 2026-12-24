<script setup lang="ts">
// A window with its address: the shop, Buggregator, a real screen.
defineProps<{ address: string }>()
</script>

<template>
  <div class="home-window">
    <div class="home-window__bar">
      <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
      <span class="home-window__address">{{ address }}</span>
      <span class="home-window__name"><slot name="name" /></span>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.home-window {
  overflow: hidden;
  min-width: 0;
  border: 1px solid var(--app-line);
  border-radius: 12px;
  background: var(--app-bg);
}

.home-window__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 14px;
  border-bottom: 1px solid var(--app-line);
  background: var(--app-bar);
  font-size: 12px;
  color: var(--app-dim);
  white-space: nowrap;
}

.home-window__bar i {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #4b5563;
}

.home-window__address {
  overflow: hidden;
  margin-left: 8px;
  font-family: var(--font-mono);
  text-overflow: ellipsis;
}

.home-window__name {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-left: auto;
  font-weight: 500;
  color: #d1d5db;
}
</style>
