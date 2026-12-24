import type { Ref } from 'vue'
import { HOP_MS, callsSeen, endOf, type AppId, type RuleId } from '~/shared/lib/proxy/payment-run'
import { paymentRun, type RunSet } from '~/data/proxy-demo'

/**
 * The payment of the hero stage, played in real time: once on load, again on
 * every choice and on `restart`. It stands still while `stage` is off screen
 * or the tab is hidden. With reduced motion no dot travels (`hop` 0), the
 * clock stays.
 *
 * Owns: the chosen rule and app, the time and the open call. The server
 * renders the first moment, the same as the browser before mount.
 */
export function usePaymentClock(stage: Ref<HTMLElement | null>, runs: RunSet) {
  const rule = ref<RuleId>('429')
  const app = ref<AppId>('plain')
  const time = ref(0)
  const hop = ref(HOP_MS)
  const openCall = ref(0)

  const run = computed(() => paymentRun(runs, rule.value, app.value))
  const end = computed(() => endOf(run.value, hop.value))
  const isOver = computed(() => time.value >= end.value)
  const calls = computed(() => callsSeen(run.value, time.value))

  const loop = useFrameLoop(stage, (_, dt) => {
    time.value = Math.min(end.value, time.value + dt * 1000)
    if (isOver.value) loop.stop()
  })

  function restart() {
    time.value = 0
    openCall.value = 0
    loop.start()
  }

  watch([rule, app], restart)
  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) hop.value = 0
    loop.start()
  })

  return { rule, app, run, time, hop, isOver, calls, openCall, restart }
}
