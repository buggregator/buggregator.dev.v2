<script setup lang="ts">
import { PHONES, type PhoneOs, type PhoneTheme } from '~/shared/lib/sms/phone'

// The body of a drawn phone with its status bar (styles: phone.css).
const props = defineProps<{
  os: PhoneOs
  theme: PhoneTheme
  // The lock screen or the shade: the wallpaper behind.
  isWall?: boolean
}>()

const size = computed(() => ({
  '--natural-width': PHONES[props.os].width,
  '--natural-height': PHONES[props.os].height,
}))
</script>

<template>
  <div class="ph" :style="size">
    <div class="ph-body" :class="`ph-body--${os}`">
      <div class="ph-theme ph-screen" :class="[`ph-theme--${os}`, `ph-theme--${theme}`, { 'ph-screen--wall': isWall }]">
        <div class="ph-status" aria-hidden="true">
          <span>12:47</span>
          <span class="ph-camera" />
          <svg viewBox="0 0 66 14" fill="currentColor">
            <path d="M0 8h3v5H0zM5 5.5h3V13H5zM10 3h3v10h-3zM15 .5h3V13h-3zM31 13l-7-8a10 10 0 0 1 14 0zM45.5 3h12v7.4h-12zM64 5h1.6v3.6H64z" />
            <rect x="43.7" y="1.2" width="19" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.2" />
          </svg>
        </div>
        <slot />
        <span class="ph-home" />
      </div>
    </div>
  </div>
</template>
