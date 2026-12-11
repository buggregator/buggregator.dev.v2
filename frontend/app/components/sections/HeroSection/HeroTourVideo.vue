<script setup lang="ts">
import { nextTick, ref } from 'vue'
import FeatureHeroVideo from '~/components/features/FeatureHeroVideo.vue'
import { HOME_VIDEO, VIDEOS } from '~/data/feature-videos'

// The tour in the home hero (#9525): HeroSection's «Watch the tour» button
// calls open(). A modal <dialog> (Esc and focus handled by the browser) with
// the overview video, which starts at once: the click is the gesture.
// The dialog is in the server render, so the page carries the VideoObject;
// the video itself loads only after the click.
const { t } = useI18n()

const video = VIDEOS[HOME_VIDEO]!
const dialog = ref<HTMLDialogElement | null>(null)
const player = ref<InstanceType<typeof FeatureHeroVideo> | null>(null)

const open = async () => {
  dialog.value?.showModal()
  await nextTick()
  player.value?.play()
}

const close = () => dialog.value?.close()

// Esc, the close button or a click on the backdrop: stop the video.
const onClose = () => player.value?.stop()

const onBackdrop = (e: MouseEvent) => {
  if (e.target === dialog.value) close()
}

defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    class="hero-tour"
    :aria-label="video.title"
    @close="onClose"
    @click="onBackdrop"
  >
    <button type="button" class="hero-tour__close" :aria-label="t('hero.tourClose')" @click="close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
    <FeatureHeroVideo ref="player" class="hero-tour__video" :videos="[video]" lazy-poster accent-color="#60a5fa" />
  </dialog>
</template>

<style scoped>
.hero-tour {
  width: min(960px, calc(100vw - 32px));
  max-width: none;
  padding: 0;
  border: 0;
  background: transparent;
  overflow: visible;
}

.hero-tour::backdrop {
  background: rgba(3, 7, 18, 0.8);
}

.hero-tour__video {
  margin: 0;
  max-width: none;
}

.hero-tour__close {
  position: absolute;
  top: -44px;
  right: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
  color: #fff;
}

.hero-tour__close svg {
  width: 18px;
  height: 18px;
}

.hero-tour__close:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}
</style>
