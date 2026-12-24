// A night of scheduled jobs on /features/cron-monitoring: what each run and
// each job is at a minute of it. Times are minutes from the start of the night.
// The words, icons and colours are those of the app (frontend cron-status.ts);
// only «Due» is the page's own: the run is due and its margin is not over yet.

export type CronTone = 'ok' | 'err' | 'miss' | 'run' | 'wait'
export type CronState = 'ok' | 'failed' | 'timeout' | 'missed' | 'running' | 'due'

export const CRON_STATES = {
  ok: { icon: 'check', label: 'OK', tone: 'ok' },
  failed: { icon: 'failed', label: 'Failed', tone: 'err' },
  timeout: { icon: 'clock', label: 'Timed out', tone: 'err' },
  missed: { icon: 'alert', label: 'Missed', tone: 'miss' },
  running: { icon: 'running', label: 'Running', tone: 'run' },
  due: { icon: 'circle', label: 'Due', tone: 'wait' },
} as const satisfies Record<CronState, { icon: string, label: string, tone: CronTone }>

export type CronRun = {
  due: number
  // When it came, if not on time. A missed run never does.
  start?: number
  // Finished, or given up: the end of the margin or of the max runtime.
  end: number
  result: 'ok' | 'failed' | 'timeout' | 'missed'
  // Said about the run once it is over, and what the job sent.
  title: string
  text: string
  output: string
}

export type CronJob = {
  name: string
  schedule: string
  // The first run after this night.
  next: string
  runs: CronRun[]
}

export const NIGHT_START = 22 * 60
export const NIGHT_LENGTH = 600

/** «02:06» for minute 246 of the night. */
export function clockOf(minute: number): string {
  const m = Math.floor(NIGHT_START + minute) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export const startOf = (run: CronRun) => run.start ?? run.due

/** Null: the run is still to come. */
export function runState(run: CronRun, now: number): CronState | null {
  if (now < run.due) return null
  if (run.result === 'missed') return now >= run.end ? 'missed' : 'due'
  if (now < startOf(run)) return 'due'
  return now < run.end ? 'running' : run.result
}

/** The newest run that is due or came. */
export const lastRun = (job: CronJob, now: number) => job.runs.findLast(run => now >= run.due) ?? null

/** The status of a job and the few words under it. */
export function jobStatus(job: CronJob, now: number): { state: CronState, note: string } {
  const run = lastRun(job, now)
  const state = run ? runState(run, now)! : 'ok'
  if (!run || state === 'ok') {
    const next = job.runs.find(r => r.due > now)
    return { state, note: `next ${next ? clockOf(next.due) : job.next}` }
  }
  const notes: Record<Exclude<CronState, 'ok'>, string> = {
    failed: `at ${clockOf(run.end)}`,
    timeout: `started ${clockOf(startOf(run))}`,
    missed: `expected at ${clockOf(run.due)}`,
    running: `since ${clockOf(startOf(run))}`,
    due: `since ${clockOf(run.due)}`,
  }
  return { state, note: notes[state] }
}

/** As «Needs attention» of the app: a running job is not in it. */
export const needsAttention = (state: CronState) => state === 'failed' || state === 'timeout' || state === 'missed'

export const jobsInTrouble = (jobs: CronJob[], now: number) => jobs.filter(job => needsAttention(jobStatus(job, now).state))

/** The run a click at `minute` means; none: the click moves the clock there. */
export function runAt(job: CronJob, minute: number, now: number): CronRun | null {
  const middle = (run: CronRun) => (run.due + run.end) / 2
  const nearest = job.runs
    .filter(run => runState(run, now))
    .sort((a, b) => Math.abs(middle(a) - minute) - Math.abs(middle(b) - minute))[0]
  if (!nearest) return null
  return job.runs.length === 1 || Math.abs(nearest.due - minute) < 20 ? nearest : null
}

export type NightReport = { icon: CronStateIcon, tone: CronTone, title: string, text: string, output: string }
export type CronStateIcon = typeof CRON_STATES[CronState]['icon']

const needs = (n: number) => (n === 1 ? 'needs' : 'need')

/** «6 jobs, 3 need attention». */
export function nightSummary(jobs: CronJob[], now: number): string {
  const bad = jobsInTrouble(jobs, now).length
  return `${jobs.length} jobs, ${bad ? `${bad} ${needs(bad)} attention` : 'all fine'}`
}

const jobLine = (job: CronJob, now: number) => {
  const { state, note } = jobStatus(job, now)
  return `${job.name.padEnd(16)}${CRON_STATES[state].label.padEnd(11)}${note}`
}

/** Said under the night: about the chosen run, or about all jobs. */
export function nightReport(jobs: CronJob[], now: number, chosen: CronRun | null, morning: number): NightReport {
  const state = chosen && runState(chosen, now)
  if (chosen && state) return runReport(chosen, state)

  const bad = jobsInTrouble(jobs, now)
  if (!bad.length) {
    return {
      icon: 'check',
      tone: 'ok',
      title: 'All jobs are fine',
      text: 'Drag the clock or play the night to see what happens next.',
      output: jobLine(jobs[0]!, now),
    }
  }
  return {
    icon: 'alert',
    tone: 'miss',
    title: `${now >= morning ? 'Good morning. ' : ''}${bad.length} ${bad.length === 1 ? 'job' : 'jobs'} ${needs(bad.length)} attention`,
    text: 'One look, before the first customer asks. Click a run to see what it said.',
    output: bad.map(job => jobLine(job, now)).join('\n'),
  }
}

function runReport(run: CronRun, state: CronState): NightReport {
  const { icon, tone } = CRON_STATES[state]
  const { title, text, output } = run
  if (state === 'due') {
    return { icon, tone, title: `Due at ${clockOf(run.due)}, no word yet`, text: 'The margin is still running.', output: '(nothing yet)' }
  }
  if (state !== 'running') return { icon, tone, title, text, output }
  // Late is known at the start, all else only at the end.
  return run.start === undefined
    ? { icon, tone, title: `Running since ${clockOf(run.due)}`, text: 'Nothing is wrong so far.', output: '(nothing yet)' }
    : { icon, tone, title, text, output: '(still running)' }
}
