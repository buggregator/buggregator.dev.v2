import { CRON_JOBS, MORNING, runOfMoment, type CronMoment } from '~/data/cron-demo'
import { lastRun, nightReport, nightSummary, runAt, type CronJob, type CronRun } from '~/shared/lib/cron/night'

// One minute of the night while it plays: the whole night in 13 seconds.
const PLAY_MINUTE = 0.022

/**
 * The night of /features/cron-monitoring: the minute the visitor looks at, the
 * run they chose and the playback. `target`: it plays only while on screen.
 */
export function useCronNight(target: Ref<HTMLElement | null>) {
  const now = ref(MORNING)
  // Shallow: the bars look for this very run.
  const chosen = shallowRef<CronRun | null>(null)
  const isPlaying = ref(false)

  const report = computed(() => nightReport(CRON_JOBS, now.value, chosen.value, MORNING))
  const summary = computed(() => nightSummary(CRON_JOBS, now.value))

  const loop = useFrameLoop(target, (_, dt) => {
    const next = now.value + dt / PLAY_MINUTE
    if (next < MORNING) now.value = next
    else finish()
  }, 60)

  function pause() {
    loop.stop()
    isPlaying.value = false
    now.value = Math.floor(now.value)
  }

  // The text is read out again before its last change: the morning is announced.
  async function finish() {
    pause()
    await nextTick()
    now.value = MORNING
  }

  function goTo(minute: number, run: CronRun | null = null) {
    pause()
    now.value = minute
    chosen.value = run
  }

  function togglePlay() {
    if (isPlaying.value) return pause()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return goTo(MORNING)
    chosen.value = null
    if (now.value >= MORNING - 1) now.value = 0
    isPlaying.value = true
    loop.start()
  }

  const showMoment = (moment: CronMoment) => goTo(moment.at, runOfMoment(moment))

  /** A click on the line of a job: a run of it, or that minute. */
  function pick(job: CronJob, minute: number) {
    const run = runAt(job, minute, now.value)
    goTo(run ? Math.floor(now.value) : Math.round(minute), run)
  }

  const pickLast = (job: CronJob) => goTo(Math.floor(now.value), lastRun(job, now.value))

  return { now, chosen, isPlaying, report, summary, goTo, togglePlay, showMoment, pick, pickLast }
}
