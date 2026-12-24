import type { Ref } from 'vue'
import type { ScenarioId } from '~/data/testing-demo'
import { endOf, eventsAt, momentsOf, shopStageAt, stepsAt, verdictOf, type RunOptions } from '~/shared/lib/testing/run'

// A playback takes about 5 s: three times slower than the real run, and
// shorter than the 15 s of a wait that gives up.
const PLAYBACK_SECONDS: Record<ScenarioId, number> = { job: 4.8, ok: 4.8, noSms: 4.2 }

/**
 * The test run in the hero. Owns the scenario, whether the last line of the
 * test is there, and the playback, which runs only while `stage` is on screen.
 * At rest, on the server and with reduced motion the run is over.
 */
export function useTestRun(stage: Ref<HTMLElement | null>) {
  const scenario = ref<ScenarioId>('job')
  const hasCheck = ref(true)
  // The last moment something changed, and the clock beside «Running».
  const now = ref(Infinity)
  const clock = ref(0)

  const options = computed<RunOptions>(() => ({ scenario: scenario.value, hasCheck: hasCheck.value }))
  const moments = computed(() => momentsOf(options.value))

  const loop = useFrameLoop(stage, (t) => {
    const last = moments.value.at(-1)!
    const at = (t / PLAYBACK_SECONDS[scenario.value]) * last
    if (at >= last) return finish()
    now.value = moments.value.findLast(moment => moment <= at) ?? 0
    clock.value = Math.min(at, endOf(options.value))
  })

  function finish() {
    loop.stop()
    now.value = Infinity
  }

  function play() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
    loop.stop()
    loop.reset()
    now.value = 0
    clock.value = 0
    loop.start()
  }

  function pick(id: ScenarioId) {
    scenario.value = id
    play()
  }

  function toggleCheck() {
    hasCheck.value = !hasCheck.value
    finish()
  }

  return {
    scenario: readonly(scenario),
    hasCheck: readonly(hasCheck),
    clock: readonly(clock),
    isRunning: computed(() => now.value < endOf(options.value)),
    steps: computed(() => stepsAt(options.value, now.value)),
    shopStage: computed(() => shopStageAt(options.value, now.value)),
    events: computed(() => eventsAt(options.value, now.value)),
    verdict: computed(() => verdictOf(options.value)),
    play,
    pick,
    toggleCheck,
  }
}
