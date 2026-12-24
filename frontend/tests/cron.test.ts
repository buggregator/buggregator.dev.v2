// Run: npm run test:cron (node --test). The night, the two limits and the
// clock changes of /features/cron-monitoring (#12154).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CRON_JOBS, CRON_MOMENTS, MORNING, runOfMoment } from '../app/data/cron-demo.ts'
import { CLOCK_ZONES, clockNights, hoursLabel, JOB_TIMES, type ZoneId } from '../app/shared/lib/cron/clock-change.ts'
import { clockOf, CRON_STATES, jobStatus, jobsInTrouble, NIGHT_LENGTH, nightReport, nightSummary, runAt, runState } from '../app/shared/lib/cron/night.ts'
import { runVerdict, startLabel } from '../app/shared/lib/cron/run-window.ts'

const job = (name: string) => CRON_JOBS.find(j => j.name === name)!
// «Missed · expected at 02:00» of a job at a clock time of the night.
const minuteOf = (clock: string) => {
  const [h, m] = clock.split(':').map(Number) as [number, number]
  return ((h * 60 + m) - 22 * 60 + 1440) % 1440
}
const at = (name: string, clock: string) => {
  const { state, note } = jobStatus(job(name), minuteOf(clock))
  return `${CRON_STATES[state].label} · ${note}`
}

test('the clock goes over midnight and shows whole minutes', () => {
  assert.deepEqual([0, 119.9, 120, 246, NIGHT_LENGTH].map(clockOf), ['22:00', '23:59', '00:00', '02:06', '08:00'])
})

test('each job: status and next run on both sides of every change', () => {
  const night: Record<string, Array<[string, string]>> = {
    'backup': [['22:00', 'OK · next 02:00'], ['01:59', 'OK · next 02:00'], ['02:00', 'Due · since 02:00'], ['02:04', 'Due · since 02:00'], ['02:05', 'Missed · expected at 02:00'], ['08:00', 'Missed · expected at 02:00']],
    'orders-export': [['01:29', 'OK · next 01:30'], ['01:30', 'Running · since 01:30'], ['01:32', 'Running · since 01:30'], ['01:33', 'OK · next tomorrow, 01:30']],
    'nightly-report': [['02:59', 'OK · next 03:00'], ['03:00', 'Running · since 03:00'], ['03:29', 'Running · since 03:00'], ['03:30', 'Timed out · started 03:00'], ['08:00', 'Timed out · started 03:00']],
    'send-invoices': [['05:00', 'Due · since 05:00'], ['05:05', 'Due · since 05:00'], ['05:06', 'Running · since 05:06'], ['05:13', 'Running · since 05:06'], ['05:14', 'OK · next tomorrow, 05:00']],
    'stock-sync': [['22:01', 'Running · since 22:00'], ['22:04', 'OK · next 22:30'], ['05:04', 'OK · next 05:30'], ['05:30', 'Running · since 05:30'], ['05:31', 'Failed · at 05:31'], ['07:59', 'Failed · at 07:31'], ['08:00', 'Running · since 08:00']],
    'cache-prune': [['22:00', 'OK · next 22:15'], ['22:16', 'OK · next 23:15'], ['07:14', 'OK · next 07:15'], ['07:16', 'OK · next 08:15']],
  }
  for (const [name, moments] of Object.entries(night)) {
    for (const [clock, expected] of moments) assert.equal(at(name, clock), expected, `${name} ${clock}`)
  }
})

test('every minute: the count is that of the jobs shown as missed, timed out or failed', () => {
  for (let now = 0; now <= NIGHT_LENGTH; now++) {
    // From the story: backup missed 02:05, report stuck 03:30, stock sync red
    // since 05:31 but for the minute each run takes.
    const stock = now >= 451 && now % 30 !== 0
    const expected = Number(now >= 245) + Number(now >= 330) + Number(stock)
    assert.equal(jobsInTrouble(CRON_JOBS, now).length, expected, clockOf(now))
    assert.equal(nightSummary(CRON_JOBS, now), `6 jobs, ${['all fine', '1 needs attention', '2 need attention', '3 need attention'][expected]}`)
    for (const j of CRON_JOBS) assert.doesNotMatch(jobStatus(j, now).note, /undefined|NaN/)
  }
})

test('the moments of the story', () => {
  const told = CRON_MOMENTS.map((m) => {
    const { title, output } = nightReport(CRON_JOBS, m.at, runOfMoment(m), MORNING)
    return [clockOf(m.at), title, output.split('\n')[0]]
  })
  assert.deepEqual(told, [
    ['02:06', 'The backup never started', '(nothing: the job did not report)'],
    ['03:30', 'The report never finished', '(no output: the job did not come back)'],
    ['05:06', 'The invoices started 6 minutes late', '(still running)'],
    ['05:32', 'The stock sync fails since 05:30', 'GET https://stock.supplier.example/v2/levels'],
    ['07:40', 'Good morning. 3 jobs need attention', 'backup          Missed     expected at 02:00'],
  ])
})

test('no run chosen: all fine, one job, several jobs', () => {
  const report = (clock: string) => nightReport(CRON_JOBS, minuteOf(clock), null, MORNING)
  assert.deepEqual([report('22:10').title, report('22:10').output], ['All jobs are fine', 'backup          OK         next 02:00'])
  // Within the margin nothing is wrong, and the line says so.
  assert.equal(report('02:02').output, 'backup          Due        since 02:00')
  assert.equal(report('02:30').title, '1 job needs attention')
  assert.deepEqual(report('07:39').output.split('\n').map(l => l.split(/ {2,}/)), [
    ['backup', 'Missed', 'expected at 02:00'], ['nightly-report', 'Timed out', 'started 03:00'], ['stock-sync', 'Failed', 'at 07:31'],
  ])
})

test('a chosen run says no more than is known at that minute', () => {
  const say = (name: string, clock: string) => nightReport(CRON_JOBS, minuteOf(clock), job(name).runs[0]!, MORNING)
  assert.equal(say('backup', '01:00').title, 'All jobs are fine')
  assert.equal(say('backup', '02:01').title, 'Due at 02:00, no word yet')
  assert.deepEqual([say('nightly-report', '03:20').title, say('nightly-report', '03:20').output], ['Running since 03:00', '(nothing yet)'])
  assert.equal(say('send-invoices', '05:02').title, 'Due at 05:00, no word yet')
  assert.equal(say('send-invoices', '05:20').output, '312 invoices sent')
})

test('a click takes the nearest run that came, else the minute', () => {
  const stock = job('stock-sync')
  assert.equal(runAt(stock, 485, MORNING)?.due, 480)
  assert.equal(runAt(stock, 497, MORNING)?.due, 510)
  assert.equal(runAt(stock, 590, 500), null)
  assert.equal(runAt(job('cache-prune'), 45, MORNING), null)
  // One run a night: a click anywhere on its line means it.
  assert.equal(runAt(job('backup'), 20, MORNING)?.due, 240)
  assert.equal(runAt(job('backup'), 240, 100), null)
})

test('runs of a job do not overlap and are over in the order they came', () => {
  for (const { name, runs } of CRON_JOBS) {
    runs.forEach((run, i) => {
      assert.ok(run.end > (run.start ?? run.due) && run.end < (runs[i + 1]?.due ?? Infinity), `${name} ${clockOf(run.due)}`)
      assert.equal(runState(run, run.end), run.result)
    })
  }
})

test('margin and max runtime: the last minute of both is still fine', () => {
  const states = [[0, 30], [5, 30], [5, 31], [6, 10], [12, 40], [null, 10]].map(([s, l]) => runVerdict(s!, l!))
  assert.deepEqual(states.map(v => [v.state, v.isStuck]), [['ok', false], ['ok', false], ['timeout', true], ['missed', false], ['missed', true], ['missed', false]])
  assert.match(states[0]!.text, /on time/)
  assert.match(states[1]!.text, /5 min late, within the margin of 5/)
  assert.match(states[2]!.text, /started 5 min late and did not end/)
  assert.match(runVerdict(0, 31).text, /started on time and did not end within 30/)
  assert.match(states[3]!.text, /start at 02:06, that is a run of its own\.$/)
  assert.match(states[4]!.text, /and it times out\.$/)
  assert.deepEqual([0, 12, null].map(startLabel), ['02:00', '02:12', 'never'])
})

type Fixture = { zone: string, date: string, job: string, runs: string[], after: string }

test('clock changes: the same answers as the schedule code of server 2.23.0', () => {
  // The fixture is what modules/sentry/cron_schedule.go of v2.23.0 answers for
  // «30 <hour> * * *»: the runs on that local day and the next one after it.
  const answers: Fixture[] = JSON.parse(readFileSync(new URL('./fixtures/cron-clock-changes.json', import.meta.url), 'utf8'))
  assert.equal(answers.length, CLOCK_ZONES.length * JOB_TIMES.length * 2)
  const iso = (date: string) => new Date(`${date} UTC`).toISOString().slice(0, 10)
  for (const zone of CLOCK_ZONES) {
    for (const time of JOB_TIMES) {
      for (const night of clockNights(zone, time)) {
        const name = `${zone.id} ${night.date} ${time}`
        const real = answers.find(a => a.zone === zone.tz && a.date === iso(night.date) && a.job === time)
        assert.ok(real, name)
        assert.equal(night.runs, real.runs.length, name)
        assert.equal(night.hours.filter(h => h.mark === 'run').length, real.runs.length, name)
        // The next one is due the day after, at the same time.
        assert.equal(new Date(`${real.date}T00:00Z`).getTime() + 86_400_000, new Date(`${real.after.slice(0, 10)}T00:00Z`).getTime(), name)
        assert.equal(real.after.slice(11), time)
      }
    }
  }
})

test('the hours: one is gone in spring, one comes again in autumn, the first is the run', () => {
  const row = (id: ZoneId, time: typeof JOB_TIMES[number]) => clockNights(CLOCK_ZONES.find(z => z.id === id)!, time).map(hoursLabel)
  assert.deepEqual(row('berlin', '02:30'), [
    '00:00; 01:00; 02:00 does not exist; 03:00; 04:00; 05:00',
    '00:00; 01:00; 02:00, the run; 02:00 again; 03:00; 04:00',
  ])
  assert.equal(row('newYork', '01:30')[1], '00:00; 01:00, the run; 01:00 again; 02:00; 03:00; 04:00')
  assert.equal(row('utc', '02:30')[0], '00:00; 01:00; 02:00, the run; 03:00; 04:00; 05:00')
  const texts = CLOCK_ZONES.flatMap(z => JOB_TIMES.flatMap(t => clockNights(z, t).map(n => n.text)))
  assert.equal(texts.filter(t => t.startsWith('There is no')).length, 2)
  assert.equal(texts.filter(t => t.includes('Only the first one counts')).length, 2)
  assert.equal(texts.filter(t => t.startsWith('It never moves')).length, 6)
})

test('the ping samples report a failure and name the time zone', () => {
  // Without /fail a broken backup is «OK», without tz the schedule is UTC.
  for (const path of ['app/pages/features/cron-monitoring.vue', 'app/components/features/cron-monitoring/CronInCode.vue']) {
    const sample = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').match(/id: 'ping',[\s\S]*?code: `([^`]*)`/)![1]!
    assert.match(sample, /\/start\?schedule=[^"]*&tz=Europe\/Berlin/, path)
    assert.match(sample, /if \.\/backup\.sh[\s\S]*else\n[^\n]*\/fail"?\nfi/, path)
  }
})

test('nothing promises an alert: the page, its texts and the menu', () => {
  const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
  const page = read('app/pages/features/cron-monitoring.vue')
  assert.match(page, /What it does not do/)
  assert.match(page, /You see a missed run when you look\. Nobody gets a message\./)
  const promise = /notif|alerts? you|get an alert|(?:sends?|gets?) (?:you )?(?:an? )?(?:message|e-?mail)|tells you/i
  assert.doesNotMatch(page.replace('Nobody gets a message.', ''), promise)
  assert.doesNotMatch(read('app/data/cron-demo.ts'), promise)
  for (const locale of ['en', 'ru', 'es']) {
    const cron = [...read(`i18n/locales/${locale}.json`).matchAll(/"cron": "([^"]*)"/g)].map(m => m[1]!)
    assert.ok(cron.length, locale)
    for (const text of cron) assert.doesNotMatch(text, /alert|notif|уведом|оповещ|avis/i, `${locale}: ${text}`)
  }
})
