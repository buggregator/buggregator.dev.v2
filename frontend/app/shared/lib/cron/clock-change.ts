// The two nights a year when the clocks change, for a job at 01:30, 02:30 or
// 03:30. What Buggregator expects is checked against the schedule code of
// server 2.23.0 (tests/fixtures/cron-clock-changes.json).

export type ZoneId = 'berlin' | 'newYork' | 'utc'
export type ClockZone = {
  id: ZoneId
  label: string
  tz: string
  // `hour`: the hour that is skipped in spring and comes twice in autumn.
  spring: { date: string, hour: number | null }
  autumn: { date: string, hour: number | null }
}

export const CLOCK_ZONES: ClockZone[] = [
  { id: 'berlin', label: 'Berlin', tz: 'Europe/Berlin', spring: { date: '28 March 2027', hour: 2 }, autumn: { date: '31 October 2027', hour: 2 } },
  { id: 'newYork', label: 'New York', tz: 'America/New_York', spring: { date: '14 March 2027', hour: 2 }, autumn: { date: '7 November 2027', hour: 1 } },
  { id: 'utc', label: 'UTC', tz: 'UTC', spring: { date: '28 March 2027', hour: null }, autumn: { date: '31 October 2027', hour: null } },
]

export const JOB_TIMES = ['01:30', '02:30', '03:30'] as const
export type JobTime = typeof JOB_TIMES[number]

export type NightHour = { key: string, clock: string, kind?: 'gone' | 'again', mark?: 'run' | 'none' }
export type ClockNight = { date: string, change: string, hours: NightHour[], runs: 0 | 1, verdict: string, text: string }

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`
const NO_CHANGE = 'UTC: nothing changes'
const UTC_TEXT = 'It never moves in UTC. In local time it moves by an hour.'

/** Both nights of the year for a job, six hours each. */
export function clockNights(zone: ClockZone, time: JobTime): [ClockNight, ClockNight] {
  const job = Number(time.slice(0, 2))
  const gone = zone.spring.hour
  const twice = zone.autumn.hour
  const isGone = gone === job
  const run = { runs: 1, verdict: 'One run expected' } as const

  const spring: NightHour[] = [0, 1, 2, 3, 4, 5].map(hour => ({
    key: clock(hour),
    clock: clock(hour),
    kind: hour === gone ? 'gone' : undefined,
    mark: hour === job ? (isGone ? 'none' : 'run') : undefined,
  }))
  const autumn: NightHour[] = [0, 1, 2, 3, 4, 5].map(hour => ({
    key: clock(hour),
    clock: clock(hour),
    mark: hour === job ? 'run' : undefined,
  }))
  if (twice !== null) {
    autumn.splice(twice + 1, 0, { key: `${clock(twice)} again`, clock: clock(twice), kind: 'again' })
    autumn.pop()
  }

  return [
    {
      date: zone.spring.date,
      change: gone === null ? NO_CHANGE : `${zone.label}: ${clock(gone)} becomes ${clock(gone + 1)}`,
      hours: spring,
      ...(isGone
        ? { runs: 0, verdict: 'No run expected', text: `There is no ${time} that night, so nothing is missed. The next run is due the day after.` }
        : { ...run, text: gone === null ? UTC_TEXT : 'This hour exists every night.' }),
    },
    {
      date: zone.autumn.date,
      change: twice === null ? NO_CHANGE : `${zone.label}: ${clock(twice)} to ${clock(twice + 1)} comes twice`,
      hours: autumn,
      ...run,
      text: twice === null ? UTC_TEXT : twice === job ? `${time} comes twice. Only the first one counts.` : 'This hour comes once.',
    },
  ]
}

/** The row of hours in words. */
export const hoursLabel = ({ hours }: ClockNight) =>
  hours.map(h => `${h.clock}${h.kind === 'gone' ? ' does not exist' : h.kind === 'again' ? ' again' : ''}${h.mark === 'run' ? ', the run' : ''}`).join('; ')
