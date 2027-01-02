// Run: npm run test:home (node --test). The home page (#12147): the story of
// order NW-20418, the features, the stacks with their ports, the configs.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { composeFile, dockerRunAllPorts } from '../app/composables/useServerBinary.ts'
import { FEATURE_WINDOWS, neighbour, windowDocs, windowVideo } from '../app/data/feature-windows.ts'
import { SITE_ICONS } from '../app/data/feature-icons.ts'
import { FEATURE_PAGES, FEATURE_RELEASE } from '../app/data/features.ts'
import { HELM_COMMAND, TEAM_CONFIG, TEAM_NEEDS } from '../app/data/home-config.ts'
import { HOME_FEATURE_COLUMNS, HOME_FEATURE_GROUPS, homeFeature, nextOpenTab, REPLACED_TOOLS } from '../app/data/home-features.ts'
import { HOME_NEWS } from '../app/data/home-news.ts'
import { HOME_SCREENS, screenVideo } from '../app/data/home-screens.ts'
import { PORTS, portsOf, STACKS, stackRows } from '../app/data/home-start.ts'
import {
  FAILED_PAYMENTS, FEED_FILTERS, feedAfter, filterFeed, GAVE_UP_MS, MOST_DECLINED, onAxis, ORDER, PAY_ENDS_AFTER, PAY_EVENTS,
  PAY_FAILS_AFTER, PAY_WALK_MS, spanLength, stepAnchor, stepOfAnchor, STORY_LOGS, STORY_SPANS, STORY_STEPS, TIMEOUTS, TRACE_SCALE_MS,
} from '../app/data/home-story.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const home = (locale: string) => JSON.parse(read(`i18n/locales/${locale}.json`)).home
const LOCALES = ['en', 'ru', 'es']

test('the lines of the order make its total', () => {
  assert.equal(ORDER.lines.reduce((sum, l) => sum + l.price, 0), ORDER.total)
})

test('events land in order; the shop gives up before the money is captured', () => {
  const times = PAY_EVENTS.map(e => e.after)
  assert.deepEqual(times, [...times].sort((a, b) => a - b))
  const captured = PAY_EVENTS.find(e => e.isAnswer)!
  assert.ok(PAY_EVENTS.find(e => e.id === 'timeout')!.after + PAY_WALK_MS <= PAY_FAILS_AFTER && PAY_FAILS_AFTER < captured.after)
  assert.ok(PAY_ENDS_AFTER > times.at(-1)! + PAY_WALK_MS)
})

test('the feed is newest first, never empty, and filters by kind', () => {
  assert.equal(feedAfter(0).length, 3)
  const all = feedAfter(PAY_EVENTS.length)
  assert.equal(all.length, 10)
  assert.equal(all[0]!.id, 'llm')
  assert.equal(new Set(all.map(e => e.id)).size, 10)
  const counts = FEED_FILTERS.map(f => filterFeed(all, f.id).length)
  assert.deepEqual(counts, [10, 1, 2, 4, 2, 1])
})

test('every event leads to a step, and an address opens it', () => {
  for (const e of feedAfter(PAY_EVENTS.length)) assert.ok(STORY_STEPS.some(s => s.id === e.step), e.id)
  assert.equal(stepOfAnchor(`#${stepAnchor('trace')}`), 'trace')
  assert.equal(stepOfAnchor('#stack'), null)
  assert.equal(stepOfAnchor(''), null)
})

test('the trace: checkout stops waiting before the provider answers', () => {
  const provider = STORY_SPANS.find(s => s.kind === 'provider')!
  assert.equal(spanLength(provider), '6.17 s')
  assert.equal(spanLength(STORY_SPANS.at(-1)!), '9 ms')
  assert.ok(GAVE_UP_MS < provider.to && provider.to < TRACE_SCALE_MS)
  assert.equal(onAxis(0), 0)
  assert.equal(onAxis(TRACE_SCALE_MS), 100)
  assert.equal(onAxis(GAVE_UP_MS), 80.19)
})

test('«Errors only» hides the answer and says how many lines', () => {
  const hidden = STORY_LOGS.filter(l => l.level !== 'Error')
  assert.equal(hidden.length, 5)
  assert.ok(hidden.some(l => l.isAnswer))
  for (const l of LOCALES) assert.match(home(l).story.hidden, /5/)
})

test('failed payments are the ones of the Metrics page', () => {
  const set = JSON.parse(read('app/data/mocks/metrics-feature.json'))
  const { split } = set.metrics.find((m: { name: string }) => m.name === 'payments.failed')
  for (const reason of ['declined', 'timeout'] as const) {
    assert.deepEqual(FAILED_PAYMENTS[reason], split.find((s: { label: string }) => s.label === reason).values)
  }
  assert.equal(FAILED_PAYMENTS.startMinute, set.startMinute)
  assert.equal(FAILED_PAYMENTS.stepMinutes, set.stepMinutes)
  assert.equal(TIMEOUTS, 64)
  assert.equal(MOST_DECLINED, 7)
})

test('every feature, each once, with a link to its page, in three columns', () => {
  const ids = HOME_FEATURE_GROUPS.flatMap(g => g.features)
  assert.equal(new Set(ids).size, ids.length)
  for (const id of Object.keys(FEATURE_PAGES)) assert.ok(ids.includes(id as never), id)
  for (const id of ids) {
    const feature = homeFeature(id)
    assert.equal(feature.to, FEATURE_PAGES[id].to, id)
    assert.ok(SITE_ICONS[feature.icon], id)
  }
  assert.deepEqual(HOME_FEATURE_COLUMNS.map(c => c.map(g => g.id)), [['broke', 'send'], ['slow', 'back'], ['talk', 'team']])
})

test('the window of a tool: its docs page, a video or a shot, a short text in every language', () => {
  for (const [id, { to }] of Object.entries(FEATURE_PAGES) as [keyof typeof FEATURE_PAGES, { to: string }][]) {
    const { shot } = FEATURE_WINDOWS[id]
    assert.ok(read(`app/pages${to}.vue`).includes(windowDocs(id)), `${id}: not the docs link of its page`)
    // One of the two: a shot nobody sees goes when the page gets its video.
    assert.notEqual(Boolean(windowVideo(id)), Boolean(shot), id)
    if (shot) assert.ok(existsSync(new URL(`../public/features/${shot}.webp`, import.meta.url)), shot)
    for (const l of LOCALES) {
      const text: string = home(l).features.about[id]
      assert.ok(text.length > 100 && text.length < 270, `${l} ${id}: ${text.length}`)
    }
  }
})

test('from tool to tool: every one once, then the first again', () => {
  const walk = ['sentry' as Parameters<typeof neighbour>[0]]
  while (walk.length <= 28) walk.push(neighbour(walk.at(-1)!, 1))
  assert.equal(new Set(walk).size, 28)
  assert.equal(walk.at(-1), 'sentry')
  assert.equal(neighbour('sentry', -1), 'jetbrains')
})

test('the community block links to the YouTube channel, beside Discord', () => {
  const block = read('app/components/home/HomeCommunity.vue')
  assert.match(block, /id: 'discord'.*\n\s*\{ id: 'youtube', event: 'youtube', href: YOUTUBE_CHANNEL \}/)
})

test('every tab of «See it in action» has a current video or a shot of its own', () => {
  for (const { id, shot } of HOME_SCREENS) {
    assert.ok(screenVideo(id) || shot, id)
    if (shot) for (const size of ['', '-390']) assert.ok(existsSync(new URL(`../public/features/${shot}${size}.webp`, import.meta.url)), shot + size)
  }
  assert.equal(screenVideo('metrics')?.name, 'metrics')
  // On its page, but of the old app.
  assert.equal(screenVideo('mcp'), undefined)
})

test('closing a tab moves the focus on, after the last one there is none', () => {
  const ids = ['a', 'b', 'c']
  assert.equal(nextOpenTab(ids, new Set(['a']), 'a'), 'b')
  assert.equal(nextOpenTab(ids, new Set(['b', 'c']), 'c'), 'a')
  assert.equal(nextOpenTab(ids, new Set(['a']), 'b'), 'c')
  assert.equal(nextOpenTab(ids, new Set(ids), 'b'), null)
})

test('a snippet lights the ports it uses, and stays as it is', () => {
  for (const s of STACKS) assert.equal(stackRows(s).map(row => row.map(p => p.text).join('')).join('\n'), s.code, s.id)
  const lit = (id: string) => [...portsOf(STACKS.find(s => s.id === id)!)].sort((a, b) => a - b)
  assert.deepEqual(lit('laravel'), [1025, 8000, 9912])
  assert.deepEqual(lit('otel'), [4317, 8000])
  assert.deepEqual(lit('browser'), [8000])
  assert.deepEqual([...portsOf({ id: 'x', label: '', file: '', lang: 'env', code: 'PORT=18000 1025' })], [8000, 1025])
  for (const s of STACKS) assert.ok(stackRows(s).flat().some(p => p.kind), `${s.id} has no colours`)
})

test('Docker Compose publishes every port of the list on this computer only', () => {
  const { ports, image } = parse(composeFile('2.23.0')).services.buggregator
  assert.equal(image, 'ghcr.io/buggregator/server:2.23.0')
  assert.deepEqual([...ports].sort(), PORTS.map(p => `127.0.0.1:${p}:${p}`).sort())
})

test('the Docker line of «Get started» publishes every port of the list too', () => {
  for (const l of LOCALES) {
    const { command } = JSON.parse(read(`i18n/locales/${l}.json`)).hero
    const line = dockerRunAllPorts(command)
    const published = [...line.matchAll(/ -p (\S+)/g)].map(m => m[1])
    assert.deepEqual(published.sort(), PORTS.map(p => `127.0.0.1:${p}:${p}`).sort(), l)
    assert.match(line, / ghcr\.io\/buggregator\/server:latest$/)
  }
})

test('the configs are valid YAML', () => {
  const file = TEAM_CONFIG.map(c => c.yaml).join('\n')
  assert.deepEqual(Object.keys(parse(file)), ['auth', 'database', 'retention', 'projects', 'webhooks', 'metrics'])
  assert.match(HELM_COMMAND, /^helm install/)
})

test('the news are of the release the NEW marks speak about, each with a picture of its own', () => {
  for (const l of LOCALES) assert.ok(home(l).news.eyebrow.endsWith(` v${FEATURE_RELEASE.version}`), l)
  assert.ok(FEATURE_RELEASE.url.endsWith(`/v${FEATURE_RELEASE.version}`))
  assert.equal(new Set(HOME_NEWS.map(n => n.src)).size, 5)
  for (const { src } of HOME_NEWS) assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), src)
  // The plugins are the demo over the cards, not one of them.
  assert.ok(!HOME_NEWS.some(n => n.id === 'plugins'))
})

test('every language has every text of the page', () => {
  const keys = (o: object, at = ''): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${at}${k}.`) : [`${at}${k}`]))
  const en = keys(home('en'))
  for (const l of LOCALES) assert.deepEqual(keys(home(l)), en, l)
  const has = (key: string) => assert.ok(en.includes(key), key)
  STORY_STEPS.forEach(s => ['name', 'answer', 'title', 'text'].forEach(k => has(`story.steps.${s.id}.${k}`)))
  ORDER.lines.forEach(l => has(`pay.${l.id}`))
  HOME_FEATURE_GROUPS.forEach(g => [`features.groups.${g.id}`, ...g.features.map(f => `features.items.${f}`)].forEach(has))
  REPLACED_TOOLS.forEach(r => [`replaces.before.${r.id}`, `replaces.now.${r.id}`].forEach(has))
  PORTS.forEach(p => has(`start.port.p${p}`))
  HOME_NEWS.forEach(n => has(`news.items.${n.id}`))
  assert.equal(en.filter(k => k.startsWith('news.items.')).length, HOME_NEWS.length)
  for (const l of LOCALES) assert.match(home(l).news.demo.writes, /\{tool\}/, l)
  TEAM_NEEDS.forEach(n => [`team.items.${n}.name`, `team.items.${n}.text`].forEach(has))
})

test('a webhook never goes straight to a chat: chats take only their own JSON', () => {
  assert.doesNotMatch(TEAM_CONFIG.find(c => c.id === 'hook')!.yaml, /chat|slack|discord|telegram/i)
})
