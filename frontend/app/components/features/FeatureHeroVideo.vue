<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { type FeatureVideo, videoFiles, videoLength, videoSchema } from '~/data/feature-videos'

// A video guide in a feature page's hero (#9501): the poster first, the video
// loads only after a click and then plays with sound and its controls. Nothing
// plays by itself, so reduced motion is respected as is. The 16:9 box is
// there from the server render on, so nothing below it moves.
const props = defineProps<{
  video: FeatureVideo
  accentColor: string
}>()

const files = computed(() => videoFiles(props.video.name))
const length = computed(() => videoLength(props.video.seconds))
const playing = ref(false)
const player = ref<HTMLVideoElement | null>(null)

const play = async () => {
  playing.value = true
  await nextTick()
  player.value?.focus()
  // A click started it, so the browser lets it play with sound; if it still
  // refuses, the controls are there.
  player.value?.play().catch(() => {})
}

const { public: { siteUrl } } = useRuntimeConfig()
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify(videoSchema(props.video, siteUrl)),
  }],
})
</script>

<template>
  <figure class="feature-video" :style="{ '--accent': accentColor }">
    <div class="feature-video__frame">
      <video
        v-if="playing"
        ref="player"
        class="feature-video__media"
        controls
        playsinline
        preload="metadata"
        :poster="files.poster"
        :aria-label="`${video.title}, video guide`"
      >
        <source :src="files.webm" type="video/webm">
        <source :src="files.mp4" type="video/mp4">
        <track kind="captions" :src="files.captions" srclang="en" label="English" default>
        <track kind="chapters" :src="files.chapters" srclang="en" label="Chapters">
      </video>
      <button
        v-else
        type="button"
        class="feature-video__poster"
        data-test="feature-video-play"
        @click="play"
      >
        <img
          :src="files.poster"
          :alt="`${video.title}: first frame of the video guide`"
          class="feature-video__media"
          width="1280"
          height="720"
          loading="eager"
          decoding="async"
        >
        <span class="feature-video__play" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" /></svg>
        </span>
        <span class="feature-video__label">
          <span class="sr-only">Play video: </span>{{ video.title }}
          <span class="feature-video__length">{{ length }}</span>
        </span>
      </button>
    </div>
  </figure>
</template>

<style scoped>
.feature-video {
  margin: 2.5rem auto 0;
  max-width: 800px;
}

.feature-video__frame {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 0.75rem;
  border: 1px solid rgb(255 255 255 / 0.1);
  background: #0b0d12;
  box-shadow: 0 20px 50px -20px rgb(0 0 0 / 0.6);
}

.feature-video__media {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feature-video__poster {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.feature-video__poster:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.feature-video__play {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 9999px;
  background: rgb(10 12 18 / 0.75);
  color: #fff;
  border: 1px solid rgb(255 255 255 / 0.25);
  transform: translate(-50%, -50%);
  transition: transform 150ms ease-out, background-color 150ms ease-out;
}

.feature-video__play svg {
  width: 1.75rem;
  height: 1.75rem;
  margin-left: 0.2rem;
}

.feature-video__poster:hover .feature-video__play,
.feature-video__poster:focus-visible .feature-video__play {
  background: var(--accent);
  transform: translate(-50%, -50%) scale(1.06);
}

.feature-video__label {
  position: absolute;
  left: 0.75rem;
  bottom: 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.625rem;
  border-radius: 0.5rem;
  background: rgb(10 12 18 / 0.8);
  color: #fff;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.2;
}

.feature-video__length {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: rgb(255 255 255 / 0.7);
}

@media (prefers-reduced-motion: reduce) {
  .feature-video__play {
    transition: none;
  }

  .feature-video__poster:hover .feature-video__play,
  .feature-video__poster:focus-visible .feature-video__play {
    transform: translate(-50%, -50%);
  }
}
</style>
