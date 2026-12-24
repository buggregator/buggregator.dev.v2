<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { type FeatureVideo, videoFiles, videoLength, videoSchema } from '~/data/feature-videos'

// A video guide in a feature page's hero (#9501): the poster first, the video
// loads only after a click and then plays with sound and its controls. Nothing
// plays by itself, so reduced motion is respected as is. The 16:9 box is
// there from the server render on, so nothing below it moves. A page with
// several videos gets a switcher above the frame; the first shows first.
const props = defineProps<{
  videos: FeatureVideo[]
  // Hidden until opened (the home tour dialog): the poster waits until shown.
  lazyPoster?: boolean
  // The video stands on its feature page too: that page tells search engines.
  isRepeated?: boolean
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
  script: props.isRepeated
    ? []
    : [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify(props.videos.map(v => videoSchema(v, siteUrl))),
      }],
})
</script>

<template>
  <figure class="feature-video">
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
          <FeatureIcon name="play" />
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
  gap: 8px;
  margin-bottom: 14px;
}

.feature-video__choice {
  min-height: 42px;
  padding: 0 16px;
  border-radius: var(--r);
  font-size: 15.5px;
  font-weight: 500;
  color: var(--text-2);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.feature-video__choice:hover {
  color: var(--text);
}

.feature-video__choice[aria-pressed='true'] {
  color: var(--text);
  box-shadow: inset 0 0 0 2px var(--link);
}

.feature-video__choice:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.feature-video__frame {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 14px;
  background: #0c0e14;
  box-shadow: 0 30px 70px rgb(4 14 48 / 0.45);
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
  color: #fff;
}

.feature-video__poster::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(transparent 50%, rgb(8 11 18 / 0.85));
}

.feature-video__poster:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

/* The white back of the beetle. */
.feature-video__play {
  --icon-size: 46px;

  position: absolute;
  top: calc(50% - 56px);
  left: calc(50% - 54px);
  display: grid;
  place-items: center;
  width: 108px;
  height: 112px;
  border-radius: 13px 13px 46px 46px;
  color: #174bb8;
  background: #fff;
  transition: scale 180ms;
}

.feature-video__poster:hover .feature-video__play {
  scale: 1.06;
}

.feature-video__label {
  position: absolute;
  right: 30px;
  bottom: 26px;
  left: 30px;
  font-size: 21px;
  font-weight: 600;
  text-align: left;
}

.feature-video__length {
  margin-left: 10px;
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 400;
}

@media (max-width: 767px) {
  .feature-video__play {
    --icon-size: 30px;

    top: calc(50% - 38px);
    left: calc(50% - 34px);
    width: 68px;
    height: 71px;
    border-radius: 8px 8px 29px 29px;
  }

  .feature-video__label {
    right: 14px;
    bottom: 12px;
    left: 14px;
    font-size: 15px;
  }
}
</style>
