<script setup lang="ts">
// A real screen of the app in a window frame. Under 640 px a wide shot is
// unreadable, so the phone gets the app's own screen at 390 px. Sizes are the
// files' own: the browser keeps the place before they load.
export type ShotImage = { src: string, width: number, height: number }

defineProps<{
  wide: ShotImage
  phone: ShotImage
  alt: string
  // What the address line of the frame says.
  address: string
}>()
</script>

<template>
  <div class="app-shot">
    <div class="app-shot__bar" aria-hidden="true">
      <i /><i /><i /><span>{{ address }}</span>
    </div>
    <picture>
      <source media="(max-width: 639px)" :srcset="phone.src" :width="phone.width" :height="phone.height">
      <img :src="wide.src" :width="wide.width" :height="wide.height" :alt="alt" loading="lazy" decoding="async">
    </picture>
  </div>
</template>

<style scoped>
.app-shot {
  overflow: hidden;
  scroll-margin-top: 88px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
  box-shadow: var(--shadow-window);
}

.app-shot__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.app-shot__bar i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: theme('colors.landing-border-hover');
}

.app-shot__bar span {
  margin-left: 4px;
}

.app-shot picture,
.app-shot img {
  display: block;
  width: 100%;
}

.app-shot img {
  height: auto;
}
</style>
