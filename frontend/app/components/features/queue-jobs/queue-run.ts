// The measured runs of /features/queue-jobs and what is true at a second of
// them. Pure: no Vue, tested by tests/queue-jobs.test.ts.
export type QueueJob = {
  id: string
  // Seconds of the run; `clicked` is when the request that sent the job began.
  clicked: number
  queued: number
  started: number
  ended: number
  // As Buggregator says them.
  waitedMs: number
  ranMs: number
  worker: number
}
export type QueueRun = { workers: number, isMailFirst: boolean, jobs: QueueJob[] }
export type RefundAttempt = { started: number, ended: number, ranMs: number, pauseMs: number | null, isFailed: boolean }
export type QueueData = {
  runs: QueueRun[]
  refund: { id: string, attempts: RefundAttempt[] }
  consoleJobId: string
}

export type JobState = 'unsent' | 'waiting' | 'running' | 'done'

/** The place of Anna's job in every run; the names are in JOBS of queue-story.ts. */
export const ANNA = 4
/** The width of the chart, in seconds: a little more than the longest run. */
export const SCALE_SECONDS = 22.5
// The end of a run stays in sight for a moment before the button says «Again».
const REST = 0.4

export const runOf = (runs: QueueRun[], workers: number, isMailFirst: boolean) =>
  runs.find(run => run.workers === workers && run.isMailFirst === isMailFirst)!

export function stateAt(job: QueueJob, at: number): JobState {
  if (at < job.queued) return 'unsent'
  if (at < job.started) return 'waiting'
  return at < job.ended ? 'running' : 'done'
}

export const lastEnd = (run: QueueRun) => Math.max(...run.jobs.map(job => job.ended))
export const stopOf = (run: QueueRun) => lastEnd(run) + REST

const indexes = (run: QueueRun, at: number, state: JobState) =>
  run.jobs.map((_, i) => i).filter(i => stateAt(run.jobs[i]!, at) === state)

/** The jobs in line, the next one first. */
export const lineAt = (run: QueueRun, at: number) =>
  indexes(run, at, 'waiting').sort((a, b) => run.jobs[a]!.started - run.jobs[b]!.started)

/** What each worker does; null: it is free. */
export const workersAt = (run: QueueRun, at: number) =>
  Array.from({ length: run.workers }, (_, worker) =>
    indexes(run, at, 'running').find(i => run.jobs[i]!.worker === worker) ?? null)

/** The bars of a job up to now, in seconds: where each starts and how long it is. */
export const barsAt = (job: QueueJob, at: number) => ({
  wait: { from: job.queued, length: Math.max(0, Math.min(at, job.started) - job.queued) },
  run: { from: job.started, length: Math.max(0, Math.min(at, job.ended) - job.started) },
})

/** The part of the job that is done, 0 to 1. */
export const progressAt = (job: QueueJob, at: number) =>
  Math.min(1, Math.max(0, (at - job.started) / (job.ended - job.started)))

export type AnnaStep = 'form' | 'waiting' | 'in'

/** What Anna sees, and the seconds since her click. */
export function annaAt(run: QueueRun, at: number): { step: AnnaStep, seconds: number } {
  const { clicked, ended } = run.jobs[ANNA]!
  const seconds = Math.max(0, Math.min(at, ended) - clicked)
  if (at < clicked) return { step: 'form', seconds }
  return { step: at < ended ? 'waiting' : 'in', seconds }
}

export function emptyLine(run: QueueRun, at: number) {
  if (at < run.jobs[0]!.queued + 0.01) return 'Nobody is waiting.'
  return at >= lastEnd(run) ? 'All five jobs are done.' : 'The line is empty.'
}

/** From the click to the money, and how much of it was work, in seconds. */
export function refundTimes(attempts: RefundAttempt[]) {
  return {
    total: attempts.at(-1)!.ended,
    work: attempts.reduce((sum, a) => sum + a.ranMs, 0) / 1000,
  }
}
