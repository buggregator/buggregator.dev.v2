// Run: npm run test:testing (node --test). The test run, the race with
// sleep() and the error sources of /features/testing-api (#12156).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { LANGUAGE_SAMPLES } from '../app/data/testing-code.ts'
import { ERROR_CASES, ERROR_SOURCES, RUNS, STEPS } from '../app/data/testing-demo.ts'
import { endOf, eventsAt, momentsOf, seconds, shopStageAt, stepsAt, verdictOf, type RunOptions } from '../app/shared/lib/testing/run.ts'
import { shortSeconds, sleepRace } from '../app/shared/lib/testing/sleep-race.ts'
import { codePieces } from '../app/shared/lib/code/code-pieces.ts'
import { errorSummary, judge, noErrorsCommand } from '../app/shared/lib/testing/error-sources.ts'

const job: RunOptions = { scenario: 'job', hasCheck: true }
const cut: RunOptions = { scenario: 'job', hasCheck: false }
const ok: RunOptions = { scenario: 'ok', hasCheck: true }
const noSms: RunOptions = { scenario: 'noSms', hasCheck: true }
const states = (options: RunOptions, now = Infinity) => stepsAt(options, now).map(s => s.state).join(' ')

test('a failed job fails the test at its last line, which sees the error', () => {
  assert.equal(states(job), 'passed passed passed passed passed failed')
  assert.equal(verdictOf(job).state, 'failed')
  assert.deepEqual(eventsAt(job, Infinity).map(e => e.icon), ['sms', 'http-dump', 'sentry'])
  assert.deepEqual(eventsAt(job, Infinity).filter(e => e.isError).map(e => e.icon), ['sentry'])
})

test('the check waits for a late error, in the hero and in every sample', () => {
  const { steps, error } = RUNS.job
  assert.match(STEPS.at(-1)!, /settle: 500/)
  assert.ok(error! > steps[4]! && error! < steps[4]! + 500, 'only the pause lets the check see the error')
  for (const { id, code } of LANGUAGE_SAMPLES) assert.match(code, /settle: (?:500|0\.5)|Settle: 500|sleep 1/, id)
})

test('without that line the same run is green, and the error is still there', () => {
  assert.equal(states(cut), 'passed passed passed passed passed deleted')
  assert.equal(verdictOf(cut).state, 'passed')
  assert.match(verdictOf(cut).text, /0\.4 seconds later/)
  assert.ok(eventsAt(cut, Infinity).some(e => e.isError))
  assert.equal(endOf(job), 1611)
  assert.equal(endOf(cut), 1107)
  assert.ok(RUNS.job.error! > endOf(cut), 'the test is over before the job fails')
})

test('all good: every step passes, the receipt comes, the time fits the run', () => {
  assert.equal(states(ok), 'passed passed passed passed passed passed')
  assert.deepEqual(eventsAt(ok, Infinity).map(e => e.icon), ['sms', 'http-dump', 'smtp'])
  assert.equal(verdictOf(ok).strong, '1.5 seconds.')
  assert.equal(verdictOf({ ...ok, hasCheck: false }).strong, '1.0 seconds.')
  assert.doesNotMatch(verdictOf({ ...ok, hasCheck: false }).text, /no error|receipt/)
})

test('no SMS: the wait fails after 15 s, the rest never runs', () => {
  assert.equal(states(noSms), 'passed passed failed waiting waiting waiting')
  assert.equal(stepsAt(noSms, Infinity)[2]!.time, '15.2 s')
  assert.equal(shopStageAt(noSms, Infinity), 'code')
  assert.deepEqual(eventsAt(noSms, Infinity), [])
  assert.equal(endOf({ ...noSms, hasCheck: false }), 15210)
})

test('in the middle of a run: one step runs, its time is not shown yet', () => {
  assert.equal(states(job, 0), 'passed now waiting waiting waiting waiting')
  assert.equal(states(job, 602), 'passed passed now waiting waiting waiting')
  assert.equal(states(job, 603), 'passed passed passed now waiting waiting')
  assert.deepEqual(stepsAt(job, 602).map(s => s.time), ['0.00 s', '0.27 s', '', '', '', ''])
  assert.deepEqual([0, 271, 603, 868].map(now => shopStageAt(job, now)), ['pay', 'code', 'typed', 'done'])
  assert.deepEqual([585, 586].map(now => eventsAt(job, now).length), [0, 1])
})

test('an event is there before the step that waited for it is over', () => {
  for (const scenario of ['job', 'ok'] as const) {
    const { steps, sms, webhook } = RUNS[scenario]
    assert.ok(sms! > steps[1]! && sms! < steps[2]!)
    assert.ok(webhook! > steps[3]! && webhook! < steps[4]!)
  }
  const moments = momentsOf(job)
  assert.equal(moments.length, 9)
  assert.deepEqual(moments, [...moments].sort((a, b) => a - b))
  assert.equal(momentsOf(noSms).length, 3)
  assert.deepEqual([0, 9999, 10_000].map(seconds), ['0.00 s', '10.00 s', '10.0 s'])
})

test('sleep(5) wastes time or comes too early, the wait does neither until 15 s', () => {
  const texts = (s: number) => sleepRace(s).rows.map(r => r.text)
  assert.deepEqual(texts(0.3), ['Passes, 4.7 s wasted', 'Goes on after 0.3 s'])
  assert.deepEqual(texts(5), ['Passes, 0.0 s wasted', 'Goes on after 5.0 s'])
  assert.deepEqual(texts(5.1), ['Fails: no SMS yet', 'Goes on after 5.1 s'])
  assert.deepEqual(sleepRace(15).rows.map(r => r.outcome), ['failed', 'good'])
  assert.deepEqual(texts(15.1), ['Fails: no SMS yet', 'Gives up after 15 s and says so'])
  assert.deepEqual([9.9, 10].map(shortSeconds), ['9.9', '10'])
})

test('the bars: sleep(5) is always a quarter of the scale, the wait ends at 15 s', () => {
  for (const s of [0.1, 3, 5, 5.1, 20]) {
    const [sleep, wait] = sleepRace(s).rows
    assert.ok(Math.abs(sleep!.works + sleep!.wastes - 25) < 1e-9, String(s))
    assert.ok(wait!.works <= 75)
  }
  assert.equal(sleepRace(20).arrival, 100)
  assert.equal(sleepRace(4).rows[0]!.works, 20)
})

test('each source adds its own errors; what is never an error never counts', () => {
  const count = (included: typeof ERROR_SOURCES) => judge(ERROR_CASES, included).filter(c => c.isError).length
  assert.deepEqual([[], ['sentry' as const], ERROR_SOURCES].map(count), [0, 1, 3])
  assert.equal(errorSummary(judge(ERROR_CASES, ['sentry']), ['sentry']), '1 error fails the test')
  assert.equal(errorSummary(judge(ERROR_CASES, ERROR_SOURCES), ERROR_SOURCES), '3 errors fail the test')
  assert.equal(errorSummary(judge(ERROR_CASES, []), []), 'Choose at least one')
  assert.deepEqual(judge(ERROR_CASES, ['sentry']).map(c => c.verdict), [
    'fails the test', 'never: only a warning', 'not checked: monolog_error', 'not checked: proxy_5xx', 'never: not a 5xx', 'never: you asked for it',
  ])
  assert.match(noErrorsCommand(ERROR_SOURCES), /include=sentry,monolog_error,proxy_5xx -d/)
  assert.match(noErrorsCommand([]), /include=sentry -d/)
})

test('the samples show the keywords of a PHP class and an async test', () => {
  const keywords = (code: string, lang: 'php' | 'js') => codePieces(code, lang).filter(p => p.kind === 'keyword').map(p => p.text)
  assert.deepEqual(keywords('final class A extends B', 'php'), ['final', 'class', 'extends'])
  assert.deepEqual(keywords('async () => await f()', 'js'), ['async', 'await'])
})

test('the customer is Anna; TypeScript comes from npm, PHP from GitHub at the tag', () => {
  const folder = new URL('../app/components/features/testing/', import.meta.url)
  const files = [new URL('../app/pages/features/testing-api.vue', import.meta.url), new URL('../app/data/testing-demo.ts', import.meta.url), new URL('../app/data/testing-code.ts', import.meta.url), ...readdirSync(folder).map(f => new URL(f, folder))]
  for (const file of files) assert.doesNotMatch(readFileSync(file, 'utf8'), /\bAda\b|ada@|composer require/, file.pathname)
  const code = readFileSync(new URL('../app/data/testing-code.ts', import.meta.url), 'utf8')
  assert.match(code, /CLIENT_TAG = 'v2\.23\.0'/)
  assert.match(code, /npm i -D @buggregator\/testing'/)
  assert.match(code, /from '@buggregator\/testing'/)
  assert.doesNotMatch(code, /sdk\/js|\.\/buggregator\/index/)
})
