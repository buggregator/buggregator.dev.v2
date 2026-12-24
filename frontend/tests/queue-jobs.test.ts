// Run: npm run test:queue-jobs (node --test). Runs, sums and samples of /features/queue-jobs (#12203).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ANNA, annaAt, barsAt, emptyLine, lastEnd, lineAt, progressAt, refundTimes, runOf, SCALE_SECONDS, stateAt, stopOf, workersAt, type QueueData } from '../app/components/features/queue-jobs/queue-run.ts'
import { commandOf, JOBS, pairLine, sayOf, sendersOf, shortId } from '../app/components/features/queue-jobs/queue-story.ts'
import { ASK, SETUP } from '../app/components/features/queue-jobs/samples.ts'

const data: QueueData = JSON.parse(readFileSync(new URL('../app/components/features/queue-jobs/queue-runs.json', import.meta.url), 'utf8'))
const { runs, refund } = data
const SWITCHES = [[1, false], [1, true], [2, false], [2, true]] as const
const slow = runOf(runs, 1, false)

test('from the click to the code: 18.9, 16.0, 2.0 and 1.0 s', () => {
  const waits = SWITCHES.map(([workers, isMailFirst]) => annaAt(runOf(runs, workers, isMailFirst), 99).seconds.toFixed(1))
  assert.deepEqual(waits, ['18.9', '16.0', '2.0', '1.0'])
})

test('the four runs: five jobs each, in the order they were sent, inside the chart', () => {
  assert.equal(runs.length, 4)
  for (const run of runs) {
    assert.equal(run.jobs.length, JOBS.length)
    assert.ok(stopOf(run) > lastEnd(run) && stopOf(run) < SCALE_SECONDS)
    for (const [i, job] of run.jobs.entries()) {
      assert.ok(job.clicked < job.queued && job.queued < job.started && job.started < job.ended, job.id)
      assert.ok(job.worker < run.workers)
      assert.ok(i === 0 || job.queued > run.jobs[i - 1]!.queued)
    }
  }
})

test('no worker has two jobs at once', () => {
  for (const run of runs) {
    for (let at = 0; at < SCALE_SECONDS; at += 0.05) {
      const running = run.jobs.filter(job => stateAt(job, at) === 'running')
      assert.equal(new Set(running.map(job => job.worker)).size, running.length)
    }
  }
})

test('a job is unsent, waits, runs and is done; each border belongs to the next state', () => {
  const { queued, started, ended } = slow.jobs[ANNA]!
  assert.deepEqual([queued - 0.01, queued, started, ended].map(at => stateAt(slow.jobs[ANNA]!, at)), ['unsent', 'waiting', 'running', 'done'])
})

test('the line: the next job first, and mail first changes the order', () => {
  assert.deepEqual(lineAt(slow, 9), [1, 2, 3, 4])
  assert.deepEqual(lineAt(runOf(runs, 1, true), 9), [4, 1, 2, 3])
  assert.deepEqual(lineAt(runOf(runs, 2, true), 2.5), [4, 3])
  assert.deepEqual(lineAt(slow, 22), [])
})

test('the workers: a job, or null when free', () => {
  assert.deepEqual(workersAt(slow, 9), [0])
  assert.deepEqual(workersAt(runOf(runs, 2, false), 1.5), [0, 1])
  assert.deepEqual(workersAt(runOf(runs, 2, false), 9), [0, null])
  assert.deepEqual(workersAt(slow, 22), [null])
})

test('an empty line says why', () => {
  assert.equal(emptyLine(slow, 0), 'Nobody is waiting.')
  assert.equal(emptyLine(slow, 0.5), 'The line is empty.')
  assert.equal(emptyLine(slow, lastEnd(slow)), 'All five jobs are done.')
})

test('bars and progress grow with the time and stop at the end', () => {
  const [exported] = slow.jobs
  assert.deepEqual(barsAt(slow.jobs[ANNA]!, 1), { wait: { from: 2.29, length: 0 }, run: { from: 21.04, length: 0 } })
  assert.equal(barsAt(slow.jobs[ANNA]!, 12.29).wait.length, 10)
  assert.equal(barsAt(slow.jobs[ANNA]!, 99).wait.length.toFixed(2), '18.75')
  assert.equal(progressAt(slow.jobs[ANNA]!, 21.09).toFixed(2), '0.50')
  assert.equal(barsAt(exported!, 99).run.length.toFixed(2), '18.03')
  assert.deepEqual([0, 99].map(at => progressAt(exported!, at)), [0, 1])
  assert.equal(progressAt(exported!, 9.065).toFixed(2), '0.50')
})

test('Anna: the form, then she waits, then she is in', () => {
  const { clicked, ended } = slow.jobs[ANNA]!
  assert.deepEqual(annaAt(slow, 0), { step: 'form', seconds: 0 })
  assert.deepEqual(annaAt(slow, clicked), { step: 'waiting', seconds: 0 })
  assert.equal(annaAt(slow, 9).seconds.toFixed(2), '6.75')
  assert.equal(annaAt(slow, ended).step, 'in')
})

test('the words fit the runs', () => {
  assert.equal(Math.round(slow.jobs[0]!.ranMs / 1000), 18)
  assert.match(sayOf(1, false), /for 18 seconds/)
  assert.match(sayOf(1, true), /waits 16 seconds/)
  assert.equal(new Set(SWITCHES.map(s => sayOf(...s))).size, 4)
  assert.equal(commandOf(false), 'php artisan queue:work --sleep=0.1')
  assert.equal(commandOf(true), 'php artisan queue:work --sleep=0.1 --queue=mail,default')
})

test('the refund: 30.9 s, 1.3 of them work, pauses of 9.8 and 19.6 s', () => {
  const { total, work } = refundTimes(refund.attempts)
  assert.deepEqual([total.toFixed(1), work.toFixed(1)], ['30.9', '1.3'])
  assert.deepEqual(refund.attempts.slice(1).map(a => (a.pauseMs! / 1000).toFixed(1)), ['9.8', '19.6'])
  assert.deepEqual(refund.attempts.map(a => a.isFailed), [true, true, false])
})

test('a request and its jobs: seven jobs, seven IDs, no link from the console', () => {
  const senders = sendersOf(data)
  const jobs = senders.flatMap(s => s.jobs)
  assert.equal(jobs.length, 7)
  assert.equal(new Set(jobs.map(j => j.id)).size, 7)
  const [exported, photos, , , command] = senders
  assert.equal(pairLine(photos!, null), 'One request, **3 jobs**. Each has its own message ID.')
  assert.ok(pairLine(photos!, photos!.jobs[2]!.id).endsWith('**a3af942b-f4b4-4e8a-80f5-717290081f09**'))
  assert.ok(pairLine(exported!, null).endsWith(`**${slow.jobs[0]!.id}**`))
  assert.match(pairLine(command!, command!.jobs[0]!.id), /^\*\*No link\.\*\*/)
  assert.equal(shortId(refund.id), 'd9c18799…dc1f')
})

test('the answers in the samples are those of the jobs on the page', () => {
  const longest = slow.jobs.reduce((a, b) => b.waitedMs > a.waitedMs ? b : a)
  assert.ok(ASK[0]!.code!.includes(`${JOBS[slow.jobs.indexOf(longest)]!.job} waited ${longest.waitedMs} ms, ran ${longest.ranMs} ms`))
  assert.ok(ASK[2]!.code!.includes(`"duration_ms": ${refund.attempts.at(-1)!.ranMs}`))
})

test('the longest wait is looked for in more than the first page of 50 jobs', () => {
  assert.match(ASK[0]!.code!, /window=1h&limit=500'/)
})

test('Setup switches traces and queue tracing on', () => {
  assert.match(SETUP[0]!.code!, /^SENTRY_TRACES_SAMPLE_RATE=1$/m)
  assert.match(SETUP[0]!.code!, /^SENTRY_TRACE_QUEUE_ENABLED=true$/m)
  assert.match(SETUP[2]!.code!, /\\Sentry\\init\(.*'traces_sample_rate' => 1\.0/)
  assert.match(SETUP[1]!.code!, /'queue_job_transactions' => env\('SENTRY_TRACE_QUEUE_ENABLED', true\)/)
})
