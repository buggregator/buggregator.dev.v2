// The story of the drawn IDE: order NW-20418, a provider that answers after
// 6.17 s and a timeout the visitor changes. Pure: no clock, no DOM.

export const PROVIDER_SECONDS = 6.17
export const TIMEOUT = { min: 3, max: 9, start: 5 } as const
// The panel keeps the newest events, as many as a visitor may scroll through.
export const PANEL_LIMIT = 9

export type PanelEventKind = 'dump' | 'timeout' | 'failedMail' | 'captured' | 'thanksMail'
export type PanelEvent = { id: number, kind: PanelEventKind, time: string, waited: number }

export type PaymentResult = { isPaid: boolean, waited: number, missing: number }

/** How a request ends that waits `timeout` seconds for the provider. */
export function payWith(timeout: number): PaymentResult {
  const isPaid = timeout >= PROVIDER_SECONDS
  return { isPaid, waited: isPaid ? PROVIDER_SECONDS : timeout, missing: isPaid ? 0 : PROVIDER_SECONDS - timeout }
}

export const clampTimeout = (seconds: number) => Math.min(TIMEOUT.max, Math.max(TIMEOUT.min, seconds))

/** What the app sends when the request is over, in the order it is sent. */
export const eventsAfter = ({ isPaid }: PaymentResult): PanelEventKind[] =>
  isPaid ? ['captured', 'thanksMail'] : ['timeout', 'failedMail']

/** «12:32» for the first run, two minutes more for each next one. */
export function timeOfRun(run: number): string {
  const minutes = 12 * 60 + 32 + run * 2
  return [Math.floor(minutes / 60) % 24, minutes % 60].map(n => String(n).padStart(2, '0')).join(':')
}

/** The newest event on top, the oldest ones leave. */
export function addEvents(events: readonly PanelEvent[], kinds: readonly PanelEventKind[], time: string, waited: number): PanelEvent[] {
  const next = (events[0]?.id ?? -1) + 1
  const added = kinds.map((kind, i) => ({ id: next + i, kind, time, waited }))
  return [...added.reverse(), ...events].slice(0, PANEL_LIMIT)
}

export type RunCaption = { tone: 'plain' | 'failed' | 'ok', title: string, text: string }

/** The line under the IDE once a request is over; `failures` counts this one too. */
export function captionAfter({ isPaid, waited, missing }: PaymentResult, failures: number): RunCaption {
  const seconds = `${waited.toFixed(2)} s`
  if (isPaid) {
    return { tone: 'ok', title: `Captured after ${seconds}`, text: `One number, ${failures + 1} runs, and you are still in the same window.` }
  }
  return {
    tone: 'failed',
    title: `Gave up after ${seconds}. The provider needed ${PROVIDER_SECONDS} s`,
    text: missing < 1
      ? `So close: ${missing.toFixed(2)} s short. One more step.`
      : 'The error and the mail that went out are in the panel. Raise the number in line 13 and run again.',
  }
}
