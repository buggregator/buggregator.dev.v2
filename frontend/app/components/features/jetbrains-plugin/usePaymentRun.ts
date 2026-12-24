import type { Ref } from 'vue'
import { addEvents, captionAfter, clampTimeout, eventsAfter, payWith, TIMEOUT, timeOfRun, type PanelEvent, type RunCaption } from './payment-run'

// The clock of a run goes faster than the real one: 6.17 s take two.
const SPEED = 3.2
const FIRST = payWith(TIMEOUT.start)

type Caption = Omit<RunCaption, 'tone'> & { tone: RunCaption['tone'] | 'waiting' }

/**
 * The run of the drawn IDE. Owns the timeout, the clock of the request, the
 * events in the panel and the line under the IDE. At first, also in the
 * server's HTML, one failed request is there. The clock stands still while
 * `stage` is off screen; with reduced motion the result comes at once.
 */
export function usePaymentRun(stage: Ref<HTMLElement | null>) {
  const timeout = ref<number>(TIMEOUT.start)
  const isBusy = ref(false)
  const elapsed = ref(FIRST.waited)
  const outcome = ref<'failed' | 'paid' | null>('failed')
  const events = ref<PanelEvent[]>(addEvents([], ['dump', ...eventsAfter(FIRST)], timeOfRun(0), FIRST.waited))
  const caption = ref<Caption>({
    tone: 'failed',
    title: 'Order NW-20418 failed: no answer from payments after 5.00 s',
    text: 'The provider needs a little longer. Raise the number in line 13, press Run and watch the panel.',
  })
  let runs = 0
  let failures = 1

  const loop = useFrameLoop(stage, (t) => {
    const { waited } = payWith(timeout.value)
    if (t * SPEED >= waited) finish()
    else elapsed.value = t * SPEED
  })

  function changeTimeout(step: number) {
    const next = clampTimeout(timeout.value + step)
    if (isBusy.value || next === timeout.value) return
    timeout.value = next
    outcome.value = null
    caption.value = { tone: 'plain', title: `The checkout now waits up to ${next.toFixed(1)} s`, text: 'Press Run.' }
  }

  function run() {
    if (isBusy.value) return
    isBusy.value = true
    outcome.value = null
    elapsed.value = 0
    runs++
    events.value = addEvents(events.value, ['dump'], timeOfRun(runs), 0)
    caption.value = { tone: 'waiting', title: 'The checkout waits for the payment …', text: `At most ${timeout.value.toFixed(1)} s, the number in line 13.` }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
    loop.reset()
    loop.start()
  }

  function finish() {
    loop.stop()
    const result = payWith(timeout.value)
    if (!result.isPaid) failures++
    elapsed.value = result.waited
    outcome.value = result.isPaid ? 'paid' : 'failed'
    events.value = addEvents(events.value, eventsAfter(result), timeOfRun(runs), result.waited)
    caption.value = captionAfter(result, failures)
    isBusy.value = false
  }

  return {
    timeout: readonly(timeout),
    isBusy: readonly(isBusy),
    elapsed: readonly(elapsed),
    outcome: readonly(outcome),
    events: readonly(events),
    caption: readonly(caption),
    changeTimeout,
    run,
  }
}
