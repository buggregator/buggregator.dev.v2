<script setup lang="ts">
import { ANSWER_TIMEOUT, GREETING, LOAD_TIMEOUT, playerNews, playerUrl, STALL_TIMEOUT, YOUTUBE_ORIGIN } from '~/shared/lib/youtube/player'

// The YouTube player of one video (#13216). Put on the page only by a click:
// from then on the browser talks to YouTube, never before. `answer`: the
// player is there; `fail`: it is blocked, too slow or refuses this video, and
// the parent plays our own file.
const props = defineProps<{ id: string, title: string }>()
const emit = defineEmits<{ answer: [], fail: [] }>()

const { locale } = useI18n()
const frame = ref<HTMLIFrameElement | null>(null)
const src = playerUrl(props.id, locale.value, window.location.origin)

let timer: ReturnType<typeof setTimeout> | undefined
let hello: ReturnType<typeof setInterval> | undefined
let hasAnswered = false
let hasPlayed = false
let isStalling = false

const failAfter = (ms: number) => {
  clearTimeout(timer)
  timer = setTimeout(() => emit('fail'), ms)
}

// The words hold no secret, and a blocked frame has no origin to name.
const greet = () => GREETING.forEach(m => frame.value?.contentWindow?.postMessage(m, '*'))
const onLoad = () => {
  if (hasAnswered) return
  failAfter(ANSWER_TIMEOUT)
  greet()
  clearInterval(hello)
  hello = setInterval(greet, 250)
}

const onMessage = (e: MessageEvent) => {
  if (e.origin !== YOUTUBE_ORIGIN || e.source !== frame.value?.contentWindow) return
  const news = playerNews(e.data)
  if (!news) return
  if (news === 'error') return emit('fail')
  if (!hasAnswered) {
    hasAnswered = true
    clearInterval(hello)
    clearTimeout(timer)
    emit('answer')
  }
  if (news === 'playing') {
    hasPlayed = true
    clearTimeout(timer)
  }
  if (news === 'buffering' && !hasPlayed && !isStalling) {
    isStalling = true
    failAfter(STALL_TIMEOUT)
  }
}

onMounted(() => {
  window.addEventListener('message', onMessage)
  failAfter(LOAD_TIMEOUT)
})
onBeforeUnmount(() => {
  window.removeEventListener('message', onMessage)
  clearTimeout(timer)
  clearInterval(hello)
})

defineExpose({ focus: () => frame.value?.focus() })
</script>

<template>
  <iframe
    ref="frame"
    :src="src"
    :title="title"
    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
    allowfullscreen
    referrerpolicy="strict-origin-when-cross-origin"
    @load="onLoad"
  />
</template>
