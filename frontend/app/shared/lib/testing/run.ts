import { RUNS, SHOP, STEPS, type ScenarioId } from '../../../data/testing-demo.ts'

// One run of the test at a moment of its time: what the lines of the test,
// the shop's page and the list behind it show. `now` is in ms from the
// cursor; Infinity is a run that is over.
export type StepState = 'passed' | 'failed' | 'now' | 'waiting' | 'deleted'
export type RunStep = { code: string, state: StepState, time: string }
export type ShopStage = 'pay' | 'code' | 'typed' | 'done'
export type BehindEvent = { icon: 'sms' | 'http-dump' | 'smtp' | 'sentry', title: string, text: string, at: number, isError?: boolean }
export type Verdict = { state: 'passed' | 'failed', strong: string, text: string }
export type RunOptions = { scenario: ScenarioId, hasCheck: boolean }

const LAST = STEPS.length - 1

/** 603 → «0.60 s», 15210 → «15.2 s». */
export const seconds = (ms: number) => `${(ms / 1000).toFixed(ms >= 10_000 ? 1 : 2)} s`

/** When the test is over; without its last line it ends one step earlier. */
export function endOf({ scenario, hasCheck }: RunOptions): number {
  const { steps } = RUNS[scenario]
  return steps[Math.min(steps.length, hasCheck ? LAST + 1 : LAST) - 1]!
}

/** Every moment something changes on the page, in order. */
export function momentsOf({ scenario }: RunOptions): number[] {
  const { steps, sms, webhook, mail, error } = RUNS[scenario]
  return [...steps, sms, webhook, mail, error].filter(at => at !== undefined).sort((a, b) => a - b)
}

export function stepsAt(options: RunOptions, now: number): RunStep[] {
  const { steps } = RUNS[options.scenario]
  // The step that fails: the wait for the SMS, or the check at the end.
  const failing = { job: LAST, noSms: 2, ok: -1 }[options.scenario]
  return STEPS.map((code, i) => {
    const end = steps[i]
    const start = i ? steps[i - 1] : 0
    let state: StepState = 'waiting'
    if (i === LAST && !options.hasCheck) state = 'deleted'
    else if (end !== undefined && now >= end) state = i === failing ? 'failed' : 'passed'
    else if (end !== undefined && now >= start!) state = 'now'
    return { code, state, time: state === 'passed' || state === 'failed' ? seconds(end!) : '' }
  })
}

export function shopStageAt({ scenario }: RunOptions, now: number): ShopStage {
  const [, paid, sms, thanks] = RUNS[scenario].steps
  if (now < paid!) return 'pay'
  if (scenario === 'noSms' || now < sms!) return 'code'
  return now < thanks! ? 'typed' : 'done'
}

export function eventsAt({ scenario }: RunOptions, now: number): BehindEvent[] {
  const { sms, webhook, mail, error } = RUNS[scenario]
  const events: Array<Omit<BehindEvent, 'at'> & { at?: number }> = [
    { icon: 'sms', title: `SMS to ${SHOP.phone}`, text: `${SHOP.code} is your Northwind code.`, at: sms },
    { icon: 'http-dump', title: 'Webhook order.paid', text: 'POST /webhooks/orders', at: webhook },
    { icon: 'smtp', title: `Mail to ${SHOP.mail}`, text: `Your receipt for ${SHOP.order}`, at: mail },
    { icon: 'sentry', title: 'ReceiptFailed in the job SendReceipt', text: SHOP.error, at: error, isError: true },
  ]
  return events.filter((e): e is BehindEvent => e.at !== undefined && now >= e.at)
}

/** What the test says once it is over. */
export function verdictOf(options: RunOptions): Verdict {
  const { scenario, hasCheck } = options
  if (scenario === 'noSms') {
    return {
      state: 'failed',
      strong: 'timeout: 0 of 1 matching events after 15s.',
      text: 'The test names the step that waited, not a missing button three lines later.',
    }
  }
  if (scenario === 'ok') {
    const strong = `${(endOf(options) / 1000).toFixed(1)} seconds.`
    return hasCheck
      ? { state: 'passed', strong, text: 'The code, the webhook and the receipt arrived, and no error was reported.' }
      : { state: 'passed', strong, text: 'The code and the webhook arrived. Now try it with “A job fails”.' }
  }
  if (hasCheck) {
    return {
      state: 'failed',
      strong: `ReceiptFailed: ${SHOP.error}.`,
      text: 'The page looks fine, but Anna never gets her receipt. The last line of the test caught it.',
    }
  }
  const { steps, error } = RUNS.job
  return {
    state: 'passed',
    strong: 'Green, and the receipt is still missing.',
    text: `The page promised it, the job failed ${((error! - steps[3]!) / 1000).toFixed(1)} seconds later, and nobody asked.`,
  }
}
