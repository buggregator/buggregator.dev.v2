import type { Ref } from 'vue'
import { runOf, stopOf, type QueueRun } from './queue-run'

// The runs play four times as fast as they were.
const SPEED = 4

/**
 * The hero of /features/queue-jobs. Owns the two switches and the second of
 * the run. A run starts on mount and on every switch, and plays while `target`
 * is on screen. With reduced motion nothing plays: the end is there at once.
 */
export function useQueueRun(runs: QueueRun[], target: Ref<HTMLElement | null>) {
  const workers = ref(1)
  const isMailFirst = ref(false)
  const at = ref(0)
  const isPlaying = ref(false)
  // Known after mount only, so that server and client render the same button.
  const isCalm = ref(false)

  const run = computed(() => runOf(runs, workers.value, isMailFirst.value))
  const stop = computed(() => stopOf(run.value))
  const isOver = computed(() => at.value >= stop.value - 0.05)

  const loop = useFrameLoop(target, (_, dt) => {
    at.value = Math.min(stop.value, at.value + dt * SPEED)
    if (at.value >= stop.value) pause()
  }, 60)

  function pause() {
    isPlaying.value = false
    loop.stop()
  }

  function play() {
    isPlaying.value = true
    loop.start()
  }

  function restart() {
    at.value = isCalm.value ? stop.value : 0
    if (!isCalm.value) play()
  }

  function press() {
    if (isCalm.value) at.value = isOver.value ? 0 : stop.value
    else if (isPlaying.value) pause()
    else if (isOver.value) restart()
    else play()
  }

  function moveTo(second: number) {
    pause()
    at.value = second
  }

  watch([workers, isMailFirst], restart)
  onMounted(() => {
    isCalm.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    restart()
  })

  return { workers, isMailFirst, run, at, isPlaying, isCalm, isOver, pause, press, moveTo }
}
