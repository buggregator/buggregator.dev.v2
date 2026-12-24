import type { Ref } from 'vue'
import { clampMugs, crumbsUntil, FAILED_AT, FIRST_ORDER, orderTotal, SPEED, suggestedFeedback } from './checkout-story'

// Timeouts in the group before the visitor's first click, that of the story included.
const EVENTS_BEFORE = 14

/**
 * The demo shop and its error. The page opens with the failed order of the
 * story. `pay` makes the next one: five seconds of waiting, shown faster and
 * only while `target` is on screen; with reduced motion the result comes at once.
 */
export function useCheckout(target: Ref<HTMLElement | null>) {
  const mugs = ref(2)
  const isPaying = ref(false)
  const elapsed = ref(0)
  const draft = ref(suggestedFeedback(orderTotal(mugs.value)))
  const error = ref({ order: FIRST_ORDER, total: orderTotal(mugs.value), events: EVENTS_BEFORE, feedback: '' })
  // For screen readers.
  const status = ref('')

  const total = computed(() => orderTotal(mugs.value))
  const crumbs = computed(() => crumbsUntil(elapsed.value))

  const loop = useFrameLoop(target, (_, dt) => {
    elapsed.value = Math.min(FAILED_AT, elapsed.value + dt * SPEED)
    if (elapsed.value >= FAILED_AT) fail()
  }, 60)

  function setMugs(count: number) {
    if (!isPaying.value) mugs.value = clampMugs(count)
  }

  function pay() {
    if (isPaying.value) return
    if (draft.value === suggestedFeedback(error.value.total)) draft.value = suggestedFeedback(total.value)
    error.value = { order: error.value.order + 1, total: total.value, events: error.value.events + 1, feedback: '' }
    status.value = ''
    elapsed.value = 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return fail()
    isPaying.value = true
    loop.start()
  }

  function fail() {
    loop.stop()
    isPaying.value = false
    status.value = `Payment failed. Buggregator shows PaymentTimeout, ${error.value.events} events in this group.`
  }

  function sendFeedback() {
    error.value.feedback = draft.value.trim()
    status.value = 'The feedback is on the error now.'
  }

  return { mugs, total, setMugs, isPaying, elapsed, crumbs, draft, error, status, pay, sendFeedback }
}
