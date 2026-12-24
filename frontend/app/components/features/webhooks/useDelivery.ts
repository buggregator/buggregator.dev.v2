import type { Ref } from 'vue'
import { RECEIVER_STATES, type ReceiverState, type WebhookEventType } from '~/data/webhooks-demo'
import { endOf, triesOf } from '~/shared/lib/webhooks/delivery'

// The two wires of an event, in seconds of the visitor; then the clock of the
// tries, six times as fast as in real life.
const FIRST_WIRE = 0.52
const SECOND_WIRE = 0.42
const SPEED = 6
const INTRO_DELAY = 900

export type Flight = { leg: 'event' | 'route', part: number }

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)

/**
 * The delivery in the hero. Owns the event, the state of n8n and the playback,
 * which runs only while `stage` is on screen. At rest, on the server and with
 * reduced motion the delivery is over. It plays once by itself after a moment.
 */
export function useDelivery(stage: Ref<HTMLElement | null>) {
  const event = ref<WebhookEventType>('sentry')
  const receiver = ref<ReceiverState>('running')
  const clock = ref(Infinity)

  const isForChat = computed(() => event.value === 'sentry')
  const tries = computed(() => triesOf(RECEIVER_STATES[receiver.value].answerAt))
  const lastSecond = computed(() => (isForChat.value ? endOf(tries.value) : 0))
  const isOver = computed(() => clock.value === Infinity)
  // Below zero the event is still on its way to the first webhook.
  const second = computed(() => (isOver.value ? lastSecond.value : (clock.value - FIRST_WIRE - SECOND_WIRE) * SPEED))
  const flight = computed<Flight | null>(() => {
    if (second.value >= 0) return null
    const part = clock.value / FIRST_WIRE
    return part < 1 ? { leg: 'event', part: ease(part) } : { leg: 'route', part: ease((clock.value - FIRST_WIRE) / SECOND_WIRE) }
  })

  const loop = useFrameLoop(stage, (t) => {
    clock.value = t
    if (second.value >= lastSecond.value) finish()
  }, 60)

  function finish() {
    loop.stop()
    clock.value = Infinity
  }

  let intro: ReturnType<typeof setTimeout> | undefined
  function play() {
    clearTimeout(intro)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
    loop.stop()
    loop.reset()
    clock.value = 0
    loop.start()
  }

  function sendEvent(type: WebhookEventType) {
    event.value = type
    play()
  }

  /** The states of n8n are about errors: only they go there. */
  function setReceiver(state: ReceiverState) {
    receiver.value = state
    sendEvent('sentry')
  }

  onMounted(() => { intro = setTimeout(play, INTRO_DELAY) })
  onUnmounted(() => clearTimeout(intro))

  return { event: readonly(event), receiver: readonly(receiver), isForChat, tries, second, flight, isOver, sendEvent, setReceiver }
}
