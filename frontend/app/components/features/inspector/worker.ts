// `isForeign`: far above what the job needed, worth a warning colour.
// Three jobs in one plain PHP process, measured with the Inspector SDK
// (#12159, 50 000 rows in the export). Not true of Laravel's queue:work: it
// resets the peak before each job itself.
export type WorkerOrder = 'first' | 'second' | 'last'
export type JobPeak = { name: string, needed: number, shown: number, isOwn: boolean, isForeign: boolean }

export const WORKER_ORDERS: { value: WorkerOrder, label: string }[] = [
  { value: 'first', label: 'first' },
  { value: 'second', label: 'second' },
  { value: 'last', label: 'last' },
]

// The first invoice of a fresh process needs a little more than a later one.
const EXPORT = { name: 'ExportOrders', needed: 39.64 }
const COLD_INVOICE = { name: 'SendInvoice NW-20417', needed: 0.67 }
const WARM_INVOICE = { name: 'SendInvoice NW-20417', needed: 0.63 }
const LAST_INVOICE = { name: 'SendInvoice NW-20419', needed: 0.63 }

const JOBS: Record<WorkerOrder, { name: string, needed: number }[]> = {
  first: [EXPORT, WARM_INVOICE, LAST_INVOICE],
  second: [COLD_INVOICE, EXPORT, LAST_INVOICE],
  last: [COLD_INVOICE, LAST_INVOICE, EXPORT],
}

/** PHP keeps the highest point since the process started, unless it is reset. */
export function jobPeaks(order: WorkerOrder, isReset: boolean): JobPeak[] {
  let highest = 0
  return JOBS[order].map(({ name, needed }) => {
    highest = Math.max(isReset ? 0 : highest, needed)
    return { name, needed, shown: highest, isOwn: highest === needed, isForeign: highest > needed * 2 }
  })
}

export function workerStory(order: WorkerOrder, isReset: boolean): string {
  if (isReset) return 'Each job starts from zero. The numbers belong to the jobs.'
  const foreign = jobPeaks(order, isReset).find(j => j.isForeign)
  if (!foreign) return 'With the big job at the end nobody notices.'
  return `An invoice that needs less than 1 MB is shown with ${foreign.shown} MB. PHP remembers the highest point since the process started, not since the job.`
}
