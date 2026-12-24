import { barsOf, functionIn, runOf, savedBy, type Bar, type RunId, type Runs } from './profile'
import { HOT_FUNCTION } from './report-story'

/**
 * The hero of /features/profiler. Owns the two switches, the scale of the
 * chart and the chosen function; everything else is counted from the
 * measured runs: the bars, the width of the chart in ms, what each fix saves
 * and the time that is gone.
 */
export function useReportFixes(runs: Runs) {
  const bars = Object.fromEntries(Object.entries(runs).map(([id, run]) => [id, barsOf(run)])) as Record<RunId, Bar[]>

  const fixes = ref<[boolean, boolean]>([false, false])
  const isFilled = ref(false)
  const chosen = ref(HOT_FUNCTION)

  const run = computed(() => runOf(fixes.value))
  const total = computed(() => runs[run.value].ms)
  const width = computed(() => isFilled.value ? total.value : runs.none.ms)

  return {
    fixes,
    isFilled,
    chosen,
    run,
    total,
    width,
    bars: computed(() => bars[run.value]),
    chosenBar: computed(() => functionIn(bars[run.value], chosen.value)),
    saved: computed(() => fixes.value.map((isOn, i) => isOn ? savedBy(runs, fixes.value, i as 0 | 1) : null)),
    /** More rows than any run has are never needed: the chart keeps its height. */
    rows: Math.max(...Object.values(bars).flat().map(b => b.depth)) + 1,
  }
}
