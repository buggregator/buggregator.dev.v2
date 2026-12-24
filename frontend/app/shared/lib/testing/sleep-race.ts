// A fixed sleep(5) next to waitForSms(), which gives up after 15 seconds, for
// an SMS that arrives after `arrival` seconds.
export const SCALE_SECONDS = 20
const SLEEP = 5
const TIMEOUT = 15

export type Outcome = 'good' | 'wasteful' | 'failed'
// `works` and `wastes` in percent of the scale.
export type RaceRow = { code: string, outcome: Outcome, works: number, wastes: number, text: string }

const percent = (s: number) => Math.min(100, (s / SCALE_SECONDS) * 100)

/** 0.3 → «0.3», 12.4 → «12». */
export const shortSeconds = (s: number) => s.toFixed(s < 10 ? 1 : 0)

export function sleepRace(arrival: number): { arrival: number, rows: RaceRow[] } {
  const isLate = arrival > SLEEP
  const isLost = arrival > TIMEOUT
  return {
    arrival: percent(arrival),
    rows: [
      {
        code: 'sleep(5)',
        outcome: isLate ? 'failed' : 'wasteful',
        works: percent(isLate ? SLEEP : arrival),
        wastes: isLate ? 0 : percent(SLEEP) - percent(arrival),
        text: isLate ? 'Fails: no SMS yet' : `Passes, ${shortSeconds(SLEEP - arrival)} s wasted`,
      },
      {
        code: 'waitForSms()',
        outcome: isLost ? 'failed' : 'good',
        works: percent(Math.min(arrival, TIMEOUT)),
        wastes: 0,
        text: isLost ? `Gives up after ${TIMEOUT} s and says so` : `Goes on after ${shortSeconds(arrival)} s`,
      },
    ],
  }
}
