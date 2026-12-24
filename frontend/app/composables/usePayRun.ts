import { feedAfter, PAY_ENDS_AFTER, PAY_EVENTS, PAY_FAILS_AFTER, PAY_WALK_MS, type PayEvent } from '~/data/home-story'

export type PayState = 'idle' | 'waiting' | 'failed'

const isMotionReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * One run of the failed payment on the home page: the events land one by one,
 * the shop gives up in the middle, the bar with the way on comes last. With
 * «reduce motion» the end state shows at once. `play()` starts over.
 * `onSend`: an event left the shop, it lands PAY_WALK_MS later.
 *
 * Owns: the timers. The server renders the state before the first click.
 */
export function usePayRun(onSend: (event: PayEvent) => void = () => {}) {
  const landed = ref(0)
  const state = ref<PayState>('idle')
  const isEnded = ref(false)
  let timers: ReturnType<typeof setTimeout>[] = []

  const events = computed(() => feedAfter(landed.value))

  const stop = () => {
    timers.forEach(clearTimeout)
    timers = []
  }

  function finish() {
    landed.value = PAY_EVENTS.length
    state.value = 'failed'
    isEnded.value = true
  }

  function play() {
    stop()
    if (isMotionReduced()) return finish()
    landed.value = 0
    state.value = 'waiting'
    isEnded.value = false
    timers = [
      ...PAY_EVENTS.map(e => setTimeout(() => onSend(e), e.after)),
      ...PAY_EVENTS.map((e, i) => setTimeout(() => { landed.value = i + 1 }, e.after + PAY_WALK_MS)),
      setTimeout(() => { state.value = 'failed' }, PAY_FAILS_AFTER),
      setTimeout(finish, PAY_ENDS_AFTER),
    ]
  }

  /** The first run starts by itself, once, when the block is on the screen. */
  function playOnce() {
    if (state.value === 'idle') play()
  }

  onUnmounted(stop)

  return { events, state, isEnded, play, playOnce }
}
