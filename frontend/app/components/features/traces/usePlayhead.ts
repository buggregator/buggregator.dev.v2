import type { Ref } from 'vue'
import { nextMoment } from './trace-story'

/**
 * A moment of the request, in ms, that plays at real speed while `target` is on
 * screen. With reduced motion nothing plays: the button goes to the next moment.
 */
export function usePlayhead(target: Ref<HTMLElement | null>, start: number, end: number) {
  const at = ref(start)
  const isPlaying = ref(false)
  // Known after mount only, so that server and client render the same button.
  const isCalm = ref(false)

  const loop = useFrameLoop(target, (_, dt) => {
    at.value = Math.min(end, at.value + dt * 1000)
    if (at.value >= end) pause()
  }, 60)

  function pause() {
    isPlaying.value = false
    loop.stop()
  }

  function press() {
    if (isCalm.value) at.value = nextMoment(at.value).at
    else if (isPlaying.value) pause()
    else {
      if (at.value >= end) at.value = 0
      isPlaying.value = true
      loop.start()
    }
  }

  function moveTo(ms: number) {
    pause()
    at.value = ms
  }

  onMounted(() => {
    isCalm.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  return { at, isPlaying, isCalm, press, moveTo }
}
