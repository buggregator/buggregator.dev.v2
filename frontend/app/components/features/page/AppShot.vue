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
      {{ address }}
    </div>
    <picture>
      <source media="(max-width: 639px)" :srcset="phone.src" :width="phone.width" :height="phone.height">
      <img :src="wide.src" :width="wide.width" :height="wide.height" :alt="alt" loading="lazy" decoding="async">
    </picture>
  </div>
</template>

<style scoped>
/* The app is dark in every theme and on every ground. */
.app-shot {
  overflow: hidden;
  scroll-margin-top: 88px;
  border-radius: 14px;
  background: #0c0e14;
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
}

.app-shot__bar {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 18px;
  font-family: var(--font-mono);
  font-size: 13.5px;
  color: var(--text-2);
  background: var(--surface);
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
