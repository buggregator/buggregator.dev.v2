import type { CRON_STATES } from './night.ts'

// Late, missed or stuck: one run due at 02:00 against the two limits of its
// job. As the server's checker does it: over the margin is missed, over the
// max runtime is timed out; the last minute of both is still fine.

export const MARGIN = 5
export const MAX_RUNTIME = 30

export type RunVerdict = { state: Extract<keyof typeof CRON_STATES, 'ok' | 'timeout' | 'missed'>, isStuck: boolean, text: string }

const minute = (m: number) => `02:${String(m).padStart(2, '0')}`

/** «02:03», or «never» for a run that did not start. */
export const startLabel = (start: number | null) => (start === null ? 'never' : minute(start))

/** `start`: minutes after 02:00, null: it never started. */
export function runVerdict(start: number | null, length: number): RunVerdict {
  const over = `At ${minute(MARGIN)} the margin is over`
  if (start === null) return { state: 'missed', isStuck: false, text: `${over} and nothing came. The job did not start, or its ping did not arrive.` }

  const isStuck = length > MAX_RUNTIME
  if (start > MARGIN) {
    return { state: 'missed', isStuck, text: `${over}, so the run counts as missed. When the job does start at ${minute(start)}, that is a run of its own${isStuck ? ', and it times out' : ''}.` }
  }
  if (isStuck) return { state: 'timeout', isStuck, text: `It started ${start ? `${start} min late` : 'on time'} and did not end within ${MAX_RUNTIME} minutes. It hung, or died without a word.` }
  return { state: 'ok', isStuck, text: start ? `It came ${start} min late, within the margin of ${MARGIN}. That is fine.` : 'It came on time.' }
}
