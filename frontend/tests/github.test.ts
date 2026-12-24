// Run: npm run test:github (node --test). The GitHub numbers: kept by the
// site's server, asked for again by the browser after a failure (#12409).
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { computed, ref } from 'vue'
import { GITHUB_ANSWERS, isKeptByTheSite } from '../server/lib/github-answers.ts'
import { lastGood } from '../server/lib/last-good.ts'

const FRESH = 1000
const RETRY = 100

// A source of numbers that can be told to fail, and a clock.
function source() {
  const state = { asked: 0, isDown: false, time: 0 }
  const get = lastGood(async () => {
    state.asked++
    await Promise.resolve()
    if (state.isDown) throw new Error('429')
    return state.asked
  }, { freshMs: FRESH, retryMs: RETRY, now: () => state.time })
  return { state, get }
}
const settled = () => new Promise(resolve => setImmediate(resolve))

test('24 at once are one question', async () => {
  const { state, get } = source()
  assert.deepEqual(await Promise.all(Array.from({ length: 24 }, get)), Array(24).fill(1))
  assert.equal(state.asked, 1)
})

test('a fresh answer is given without a question, an old one while the next is fetched', async () => {
  const { state, get } = source()
  await get()
  state.time = FRESH - 1
  assert.equal(await get(), 1)
  assert.equal(state.asked, 1)
  state.time = FRESH
  assert.equal(await get(), 1)
  await settled()
  assert.equal(await get(), 2)
  assert.equal(state.asked, 2)
})

test('the last good answer stays when the source fails, and the source gets a pause', async () => {
  const { state, get } = source()
  await get()
  state.isDown = true
  state.time = FRESH
  assert.equal(await get(), 1)
  await settled()
  state.time = FRESH + RETRY - 1
  assert.equal(await get(), 1)
  assert.equal(state.asked, 2)
  state.isDown = false
  state.time = FRESH + RETRY
  await get()
  await settled()
  assert.equal(await get(), 3)
})

test('with nothing kept a failure is told, and the next one asks again', async () => {
  const { state, get } = source()
  state.isDown = true
  await assert.rejects(get(), /429/)
  state.isDown = false
  assert.equal(await get(), 2)
})

test('an answer without data is not kept', async () => {
  const answers = [{ repos: [] }, { repos: [{ slug: 'server' }] }]
  const get = lastGood(async () => answers.shift()!, { freshMs: FRESH, retryMs: RETRY, isGood: GITHUB_ANSWERS.repos })
  await assert.rejects(get(), /no data/)
  assert.deepEqual(await get(), { repos: [{ slug: 'server' }] })
  // An empty Lua table may come as {}.
  assert.equal(GITHUB_ANSWERS.contributors({ contributors: {} }), false)
  assert.equal(GITHUB_ANSWERS.stats({ downloads: null }), false)
  assert.equal(GITHUB_ANSWERS.stats({ downloads: { total: 1 } }), true)
})

test('the site answers for the three numbers only, the webhook goes to the backend', () => {
  for (const name of ['repos', 'contributors', 'stats']) assert.ok(isKeptByTheSite('GET', `/api/public/github/${name}`))
  assert.equal(isKeptByTheSite('POST', '/api/public/github/webhook'), false)
  assert.equal(isKeptByTheSite('GET', '/api/public/github/webhook'), false)
  assert.equal(isKeptByTheSite('GET', '/api/public/github/toString'), false)
  assert.equal(isKeptByTheSite('GET', '/api/public/env/config.json'), false)
})

// The store, with Nuxt's auto-imports put in place.
const down = new Set<string>()
const asked: string[] = []
const ANSWERS: Record<string, unknown> = {
  repos: { repos: [{ slug: 'server', stars: 1100 }], downloads: { total: 5 } },
  contributors: { contributors: [{ login: 'butschster' }, { login: 'copilot' }] },
  stats: { downloads: { total: 7 }, history: [{ date: '2026-12-24' }] },
}
Object.assign(globalThis, {
  ref,
  computed,
  $fetch: async (url: string) => {
    const name = url.split('/').pop()!
    asked.push(name)
    if (down.has(name)) throw new Error('502')
    return ANSWERS[name]
  },
})
const { useGitHubStore } = await import('../app/stores/github.ts')

beforeEach(() => {
  setActivePinia(createPinia())
  down.clear()
  asked.length = 0
})

test('a failed answer is not marked as loaded: the next call asks once more', async () => {
  const github = useGitHubStore()
  down.add('repos').add('stats')
  await Promise.all([github.load(), github.loadStats()])
  assert.deepEqual([github.loaded, github.statsLoaded, github.totalStars], [false, false, 0])
  // What did come is there.
  assert.deepEqual(github.contributors.map(c => c.login), ['butschster'])

  down.clear()
  await Promise.all([github.load(), github.loadStats()])
  assert.deepEqual([github.loaded, github.statsLoaded, github.totalStars], [true, true, 1100])
  assert.equal(github.statsHistory.length, 1)
})

test('loaded once, the numbers are not asked for again', async () => {
  const github = useGitHubStore()
  for (let i = 0; i < 2; i++) await Promise.all([github.load(), github.loadStats()])
  assert.deepEqual(asked.sort(), ['contributors', 'repos', 'stats'])
})
