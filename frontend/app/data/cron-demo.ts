import { NIGHT_LENGTH, type CronJob, type CronRun } from '../shared/lib/cron/night.ts'

// The night of 24 December in the made-up shop «Northwind» on
// /features/cron-monitoring: six jobs, four of them with a story.

/** The end of the story, 07:40: also what the server's HTML shows. */
export const MORNING = 580

// The token of the stock supplier expires at 05:12: 05:30 is the first failure.
const TOKEN_EXPIRED = 450

const everyRun = (first: number, step: number, run: (due: number) => CronRun): CronRun[] =>
  Array.from({ length: Math.floor((NIGHT_LENGTH - first) / step) + 1 }, (_, i) => run(first + i * step))

// Two or three minutes, not the same each time and the same on every visit.
const syncLength = (due: number) => 2 + (due * 37 % 97) / 97 * 1.2

export const CRON_JOBS: CronJob[] = [
  {
    name: 'backup',
    schedule: 'every day at 02:00',
    next: 'tomorrow, 02:00',
    runs: [{
      due: 240,
      end: 245,
      result: 'missed',
      title: 'The backup never started',
      text: 'It was due at 02:00. No word came by 02:05, so the run counts as missed. Look at the scheduler or the server it runs on.',
      output: '(nothing: the job did not report)',
    }],
  },
  {
    name: 'orders-export',
    schedule: 'every day at 01:30',
    next: 'tomorrow, 01:30',
    runs: [{ due: 210, end: 213, result: 'ok', title: 'The export is fine', text: 'It took 3 minutes, as on every night.', output: 'orders.csv: 1284 rows' }],
  },
  {
    name: 'nightly-report',
    schedule: 'every day at 03:00',
    next: 'tomorrow, 03:00',
    runs: [{
      due: 300,
      end: 330,
      result: 'timeout',
      title: 'The report never finished',
      text: 'It started at 03:00 and usually needs 8 minutes. After its max runtime of 30 minutes it counts as stuck.',
      output: '(no output: the job did not come back)',
    }],
  },
  {
    name: 'send-invoices',
    schedule: 'every day at 05:00',
    next: 'tomorrow, 05:00',
    runs: [{
      due: 420,
      start: 426,
      end: 434,
      result: 'ok',
      title: 'The invoices started 6 minutes late',
      text: 'The margin of this job is 10 minutes, so the run is late and still fine.',
      output: '312 invoices sent',
    }],
  },
  {
    name: 'stock-sync',
    schedule: 'every 30 minutes',
    next: '08:30',
    runs: everyRun(0, 30, due => due >= TOKEN_EXPIRED
      ? {
          due,
          end: due + 1,
          result: 'failed',
          title: 'The stock sync fails since 05:30',
          text: 'Every run since then ends the same way. The output says why.',
          output: 'GET https://stock.supplier.example/v2/levels\nHTTP 401 Unauthorized\nstock-sync: token expired at 05:12',
        }
      : { due, end: due + syncLength(due), result: 'ok', title: 'The stock sync is fine', text: 'It runs every 30 minutes and takes 2 or 3.', output: 'levels: 4120 items' }),
  },
  {
    name: 'cache-prune',
    schedule: 'every hour at :15',
    next: '08:15',
    runs: everyRun(15, 60, due => ({ due, end: due + 1, result: 'ok', title: 'The cache is pruned', text: 'A short job, every hour.', output: '(the job sent no output)' })),
  },
]

/** The moments of the story; `run`: the one it is about. */
export type CronMoment = { at: number, label: string, run: { job: string, due: number } | null }

export const CRON_MOMENTS: CronMoment[] = [
  { at: 246, label: 'Backup missing', run: { job: 'backup', due: 240 } },
  { at: 330, label: 'Report hangs', run: { job: 'nightly-report', due: 300 } },
  { at: 426, label: 'Invoices late', run: { job: 'send-invoices', due: 420 } },
  { at: 452, label: 'Stock fails', run: { job: 'stock-sync', due: 450 } },
  { at: MORNING, label: 'Morning', run: null },
]

export function runOfMoment({ run }: CronMoment): CronRun | null {
  return CRON_JOBS.find(job => job.name === run?.job)?.runs.find(r => r.due === run?.due) ?? null
}
