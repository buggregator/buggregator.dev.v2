<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import YouTubeFrame from '~/components/features/YouTubeFrame.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import { type FeatureVideo, videoFiles, videoLength, videoSchema, type WatchPage, YOUTUBE_CHANNEL, youtubeUrl } from '~/data/feature-videos'

// A video guide in a feature page's hero (#9501): the poster first, the video
// loads only after a click and then plays with sound and its controls. Nothing
// plays by itself, so reduced motion is respected as is. The 16:9 box is
// there from the server render on, so nothing below it moves. A page with
// several videos gets a switcher above the frame; the first shows first.
// A video on YouTube plays there (#13216), so the view counts for the channel;
// without an id, or when YouTube does not answer, our own file plays.
const props = defineProps<{
  videos: FeatureVideo[]
  // Hidden until opened (the home tour dialog): the poster waits until shown.
  lazyPoster?: boolean
  // The video stands on its feature page too: that page tells search engines.
  isRepeated?: boolean
  // The page is about this one video (a tip): the cover is a real <video>,
  // search engines look for one, and the marks name the page and its chapters.
  page?: WatchPage
  // The second a click starts from.
  start?: number
}>()

const current = ref(0)
const video = computed(() => props.videos[current.value] ?? props.videos[0]!)
const files = computed(() => videoFiles(video.value.name))
const length = computed(() => videoLength(video.value.seconds))
// `connecting`: the cover stays until the YouTube player answers.
const state = ref<'cover' | 'connecting' | 'youtube' | 'file'>('cover')
const player = ref<HTMLVideoElement | null>(null)
const from = ref(props.start ?? 0)
watch(() => props.start, (second) => { from.value = second ?? 0 })
const youtube = ref<InstanceType<typeof YouTubeFrame> | null>(null)
const frame = ref<HTMLElement | null>(null)
const { t } = useI18n()

// Another video: its poster, nothing plays until the next click.
const choose = (index: number) => {
  current.value = index
  state.value = 'cover'
}

// «Errors in Buggregator» → «Errors», for the switcher.
const shortTitle = (v: FeatureVideo) => v.title.replace(/ in Buggregator$/, '')

const play = () => {
  if (state.value !== 'cover') return
  if (video.value.youtube) state.value = 'connecting'
  else playFile()
}

// Safari forgets a second set before the file's length is known.
const seekFile = () => {
  const el = player.value
  if (!el) return
  const seek = () => { el.currentTime = from.value }
  if (el.readyState) seek()
  else el.addEventListener('loadedmetadata', seek, { once: true })
}

const playFile = async (takesFocus = true) => {
  state.value = 'file'
  await nextTick()
  if (takesFocus) player.value?.focus()
  if (from.value) seekFile()
  // A click started it, so the browser lets it play with sound; if it still
  // refuses, the controls are there.
  player.value?.play().catch(() => {})
}

// The cover goes; the keyboard moves on to the player only from the cover or
// the player: seconds have passed, the visitor may be elsewhere on the page.
const hasFocus = () => !!frame.value?.contains(document.activeElement)
const onFail = () => playFile(hasFocus())
const onAnswer = async () => {
  const hadFocus = hasFocus()
  state.value = 'youtube'
  await nextTick()
  if (hadFocus) youtube.value?.focus()
}

// A chapter: from its second at once, whatever shows now.
const playFrom = (second: number) => {
  from.value = second
  // The page may still glide to the link that got the focus: the player is in
  // view now and would be carried away. Stop the glide, then look. Firefox
  // stops only for a scroll to another place, so one pixel on; not `scrollBy`.
  window.scrollTo({ top: window.scrollY + 1, behavior: 'instant' })
  frame.value?.scrollIntoView({ block: 'nearest' })
  if (state.value === 'cover') return play()
  if (state.value !== 'file') return youtube.value?.seek(second)
  seekFile()
  player.value?.play().catch(() => {})
}

// Back to the poster (a dialog closing): the video stops and unloads.
const stop = () => {
  player.value?.pause()
  state.value = 'cover'
}

defineExpose({ play, playFrom, stop })

const { public: { siteUrl } } = useRuntimeConfig()
useHead({
  script: props.isRepeated
    ? []
    : [{
        type: 'application/ld+json',
        innerHTML: JSON.stringify(props.videos.map(v => videoSchema(v, siteUrl, props.page))),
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
    <div ref="frame" class="feature-video__frame">
      <video
        v-if="state === 'file'"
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
      <YouTubeFrame
        v-if="video.youtube && (state === 'connecting' || state === 'youtube')"
        :id="video.youtube"
        :key="video.name"
        ref="youtube"
        class="feature-video__media"
        :title="`${video.title}, video guide`"
        :start="from"
        @answer="onAnswer"
        @fail="onFail"
      />
      <video
        v-if="page && (state === 'cover' || state === 'connecting')"
        class="feature-video__media feature-video__cover"
        playsinline
        preload="none"
        width="1280"
        height="720"
        :poster="files.poster"
        :aria-label="`${video.title}, video guide`"
      >
        <source :src="files.webm" type="video/webm">
        <source :src="files.mp4" type="video/mp4">
      </video>
      <button
        v-if="state === 'cover' || state === 'connecting'"
        type="button"
        class="feature-video__poster"
        :class="{ 'is-connecting': state === 'connecting' }"
        :aria-busy="state === 'connecting'"
        data-test="feature-video-play"
        @click="play"
      >
        <img
          v-if="!page"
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
    <figcaption v-if="video.youtube && !isRepeated" class="feature-video__links">
      <SiteLink :href="youtubeUrl(video.youtube)">{{ t('video.onYoutube') }}</SiteLink>
      <SiteLink v-if="YOUTUBE_CHANNEL" :href="YOUTUBE_CHANNEL">{{ t('video.channel') }}</SiteLink>
    </figcaption>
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
  scroll-margin-top: 88px;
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

.feature-video__cover {
  position: absolute;
  inset: 0;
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

/* The player loads: the button breathes, slowly enough to be calm. */
@media (prefers-reduced-motion: no-preference) {
  .is-connecting .feature-video__play {
    animation: feature-video-wait 1.2s ease-in-out infinite alternate;
  }

  @keyframes feature-video-wait {
    to { opacity: 0.55; }
  }
}

.feature-video__links {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  margin-top: 14px;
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

/* A title of two lines needs the room under the button. */
@media (max-width: 359px) {
  .feature-video__play {
    top: calc(50% - 56px);
  }
}
</style>
