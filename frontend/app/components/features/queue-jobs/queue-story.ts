import type { CodeLine } from '~/components/features/sentry/checkout-story'
import type { QueueData } from './queue-run'

// The words of /features/queue-jobs (design #12112).
export const JOBS = [
  { job: 'ExportOrders', name: 'All orders of 2026' },
  { job: 'ResizePhoto', name: 'Mug photo' },
  { job: 'ResizePhoto', name: 'Lamp photo' },
  { job: 'ResizePhoto', name: 'Candle photo' },
  { job: 'SendSignInCode', name: 'Anna’s code' },
] as const

/** One line per run; **bold** is drawn by RichLine. */
export function sayOf(workers: number, isMailFirst: boolean) {
  if (workers === 1) {
    return isMailFirst
      ? 'Mail goes first now, and Anna still waits 16 seconds: **a worker finishes what it has started.**'
      : 'One worker. The export holds it for 18 seconds, three photos stand in front of Anna, and her code goes out last.'
  }
  return isMailFirst
    ? 'Two workers, mail first. Only the photo that was already running stands before the code.'
    : 'The second worker takes the photos, then the code. The export runs on beside them.'
}

/** The command of the worker as it ran. */
export const commandOf = (isMailFirst: boolean) =>
  `php artisan queue:work --sleep=0.1${isMailFirst ? ' --queue=mail,default' : ''}`

export const REFUND_JOB = `public int $tries = 3;

public function backoff(): array
{
    return [10, 20];
}`

export const REFUND_ERROR = { type: 'RuntimeException', text: 'Refund refused: the payment of NW-20418 is not settled yet' }
/** What the worker printed when the refund went through. */
export const REFUND_LOG = '471.15ms DONE'

export const PROVIDER_LINES: CodeLine[] = [
  { no: 12, text: `        $answer = $this->post('/refunds', compact('order', 'cents'));` },
  { no: 13, text: '' },
  { no: 14, text: `        if ($answer['status'] === 'refused') {` },
  { no: 15, text: `            throw new RuntimeException("Refund refused: {$answer['reason']}");`, tone: 'wrong' },
  { no: 16, text: '        }' },
  { no: 17, text: '    }' },
]

export type SentJob = { job: string, id: string }
// `isConsole`: sent by a command, so there is no request to lead back to.
export type Sender = { title: string, path: string, jobs: SentJob[], isConsole?: boolean }

/** Who sent which job: the requests of the first run, the refund and a console command. */
export function sendersOf({ runs, refund, consoleJobId }: QueueData): Sender[] {
  const [exported, mug, lamp, candle, code] = runs[0]!.jobs.map((job, i) => ({ job: JOBS[i]!.job, id: job.id }))
  return [
    { title: 'Export of all orders', path: '/admin/orders/export', jobs: [exported!] },
    { title: 'Three photos uploaded', path: '/admin/products/photos', jobs: [mug!, lamp!, candle!] },
    { title: 'Anna wants to sign in', path: '/login/code', jobs: [code!] },
    { title: 'Refund of NW-20418', path: '/admin/orders/{number}/refund', jobs: [{ job: 'RefundPayment', id: refund.id }] },
    { title: 'Started from the console', path: 'artisan stock:refresh', jobs: [{ job: 'RefreshStock', id: consoleJobId }], isConsole: true },
  ]
}

/** The line under the pairs; `jobId` is set when one job was chosen. */
export function pairLine(sender: Sender, jobId: string | null) {
  if (sender.isConsole) return '**No link.** A job sent from the console has no stored request. Buggregator writes “not known” instead of guessing.'
  if (sender.jobs.length > 1 && !jobId) return `One request, **${sender.jobs.length} jobs**. Each has its own message ID.`
  return `Both sides carry \`messaging.message.id\` **${jobId ?? sender.jobs[0]!.id}**`
}

export const shortId = (id: string) => `${id.slice(0, 8)}…${id.slice(-4)}`
