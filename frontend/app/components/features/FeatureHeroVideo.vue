<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { type FeatureVideo, videoFiles, videoLength, videoSchema } from '~/data/feature-videos'

// A video guide in a feature page's hero (#9501): the poster first, the video
// loads only after a click and then plays with sound and its controls. Nothing
// plays by itself, so reduced motion is respected as is. The 16:9 box is
// there from the server render on, so nothing below it moves. A page with
// several videos gets a switcher above the frame; the first shows first.
const props = defineProps<{
  videos: FeatureVideo[]
  accentColor: string
  // Hidden until opened (the home tour dialog): the poster waits until shown.
  lazyPoster?: boolean
}>()

const current = ref(0)
const video = computed(() => props.videos[current.value] ?? props.videos[0])
const files = computed(() => videoFiles(video.value.name))
const length = computed(() => videoLength(video.value.seconds))
const playing = ref(false)
const player = ref<HTMLVideoElement | null>(null)

// Another video: its poster, nothing plays until the next click.
const choose = (index: number) => {
  current.value = index
  playing.value = false
}

// «Errors in Buggregator» → «Errors», for the switcher.
const shortTitle = (v: FeatureVideo) => v.title.replace(/ in Buggregator$/, '')

const play = async () => {
  playing.value = true
  await nextTick()
  player.value?.focus()
  // A click started it, so the browser lets it play with sound; if it still
  // refuses, the controls are there.
  player.value?.play().catch(() => {})
}

// Back to the poster (a dialog closing): the video stops and unloads.
const stop = () => {
  player.value?.pause()
  playing.value = false
}

defineExpose({ play, stop })

const { public: { siteUrl } } = useRuntimeConfig()
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify(props.videos.map(v => videoSchema(v, siteUrl))),
  }],
})
</script>

<template>
  <figure class="feature-video" :style="{ '--accent': accentColor }">
    <div
      v-if="videos.length > 1"
      class="feature-video__switch"
      role="group"
      aria-label="Video guides"
    >
      <button
        v-for="(v, i) in videos"
        :key="v.name"
        type="button"
        class="feature-video__choice"
        :aria-pressed="i === current"
        data-test="feature-video-choice"
        @click="choose(i)"
      >
        {{ shortTitle(v) }} <span class="feature-video__length">{{ videoLength(v.seconds) }}</span>
      </button>
    </div>
    <div class="feature-video__frame">
      <video
        v-if="playing"
        :key="video.name"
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
          :loading="lazyPoster ? 'lazy' : 'eager'"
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
  /* A page of its own layout sets both (FeatureVideoBlock). */
  margin: var(--video-margin, 2.5rem auto 0);
  max-width: var(--video-width, 800px);
}

.feature-video__switch {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.feature-video__choice {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0.375rem 0.875rem;
  border-radius: 9999px;
  border: 1px solid rgb(255 255 255 / 0.15);
  background: rgb(255 255 255 / 0.04);
  color: rgb(255 255 255 / 0.75);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 150ms ease-out, color 150ms ease-out;
}

.feature-video__choice:hover {
  color: #fff;
  border-color: rgb(255 255 255 / 0.3);
}

.feature-video__choice[aria-pressed='true'] {
  color: #fff;
  border-color: var(--accent);
  background: rgb(255 255 255 / 0.08);
}

.feature-video__choice:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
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
  outline-offset: -3px;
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
  .feature-video__choice,
  .feature-video__play {
    transition: none;
  }

  .feature-video__poster:hover .feature-video__play,
  .feature-video__poster:focus-visible .feature-video__play {
    transform: translate(-50%, -50%);
  }
}
</style>
