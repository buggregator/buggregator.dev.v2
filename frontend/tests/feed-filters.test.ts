// Run: npm run test:feed-filters (node --test). Counts and rules of /features/feed-filters (#12169).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EVENT_KINDS, fate, FIELD_COLUMNS, LINK_EXAMPLES, MACHINES, PRESETS, TEAM_EVENTS, valueLabel } from '../app/data/feed-filters-demo.ts'
import { clock, matches, parseQuery, search, toggleFilter, toQuery, valueCounts, type FeedFilter, type TeamEvent } from '../app/shared/lib/feed-filters/filters.ts'
import { clear, createFeed, isPauseKey, receive, toggleFavorite, toggleOnTop, togglePause } from '../app/shared/lib/feed-filters/live-feed.ts'

const count = (query: string) => TEAM_EVENTS.filter(e => matches(e, parseQuery(query).filters)).length
const is = (key: FeedFilter['key'], value: string): FeedFilter => ({ key, value, not: false })
const not = (key: FeedFilter['key'], value: string): FeedFilter => ({ key, value, not: true })

// Every number here was read from /api/events of a clean 2.23.0 with the same events.
test('the counts are what the server answers', () => {
  const answers: Record<string, number> = {
    '': 412, 'host=ada-laptop': 6, 'not.host=ci-runner-3': 116, 'level=error': 63, 'type=sentry&not.host=ci-runner-3': 23, 'host=ben-pc': 25,
    'host=ada-laptop&level=error': 2, 'host=mia-mbp': 10, 'tag=feature:checkout': 2, 'env=staging&user=anna@example.com': 5,
    'tag=feature:checkout&tag=suite:e2e': 0, 'level=ERROR': 63,
  }
  for (const [query, events] of Object.entries(answers)) assert.equal(count(query), events, query)
  assert.equal(search(TEAM_EVENTS, 'tax rate').length, 3)
})

test('the presets and the examples find what the texts say', () => {
  assert.deepEqual(PRESETS.map(p => count(p.query)), [412, 6, 116, 2])
  assert.deepEqual(LINK_EXAMPLES.map(e => count(e.query)), [10, 2, 5, 23])
  assert.deepEqual(MACHINES.map(h => TEAM_EVENTS.filter(e => (e.host ?? '') === h).length), [296, 71, 25, 10, 6, 4])
})

const event = (fields: Partial<TeamEvent>): TeamEvent => ({ id: 1, minute: 0, type: 'monolog', title: 'Order paid', source: 'app', ...fields })

test('one field: any value; two fields: both; not: hides, and keeps events without the field', () => {
  const a = event({ host: 'a', level: 'info' })
  assert.ok(matches(a, []))
  assert.ok(matches(a, [is('host', 'a'), is('host', 'b')]))
  assert.ok(matches(a, [is('host', 'b'), is('host', 'a')]))
  assert.ok(!matches(a, [is('host', 'a'), is('level', 'error')]))
  assert.ok(!matches(a, [not('host', 'a')]))
  assert.ok(!matches(event({}), [is('host', 'a')]))
  assert.ok(matches(event({}), [not('host', 'a')]))
})

test('each tag name is a field of its own', () => {
  const tagged = event({ tag: 'feature:checkout' })
  assert.ok(matches(tagged, [is('tag', 'feature:checkout'), is('tag', 'feature:cart')]))
  assert.ok(!matches(tagged, [is('tag', 'feature:checkout'), is('tag', 'suite:e2e')]))
})

test('search: the text as it stands, any case', () => {
  assert.equal(search([event({})], ' ORDER paid ').length, 1)
  assert.equal(search([event({})], 'paid order').length, 0)
  assert.equal(search([event({})], 'app').length, 1)
  assert.equal(search([event({})], '').length, 1)
})

test('the values of a field ignore its own filter, not the others', () => {
  const hosts = valueCounts(TEAM_EVENTS, [is('host', 'ada-laptop')], 'host')
  assert.deepEqual(hosts.map(h => [h.value, h.count]), [['ci-runner-3', 296], ['staging-1', 71], ['ben-pc', 25], ['mia-mbp', 10], ['ada-laptop', 6]])
  assert.deepEqual(valueCounts(TEAM_EVENTS, [is('host', 'ada-laptop')], 'level').map(l => [l.value, l.count]), [['error', 2], ['info', 2], ['warning', 1]])
  assert.deepEqual(valueCounts(TEAM_EVENTS, [is('host', 'nobody')], 'env'), [])
})

test('a second click takes a filter away, the other sign replaces it', () => {
  const one = toggleFilter([], is('host', 'a'))
  assert.deepEqual(one, [is('host', 'a')])
  assert.deepEqual(toggleFilter(one, is('host', 'a')), [])
  assert.deepEqual(toggleFilter(one, not('host', 'a')), [not('host', 'a')])
  assert.deepEqual(toggleFilter(one, is('host', 'b')), [is('host', 'a'), is('host', 'b')])
})

test('the address and back', () => {
  for (const { query } of PRESETS) assert.equal(toQuery(parseQuery(query).filters), query)
  assert.deepEqual(parseQuery('http://buggregator.team/?not.level=DEBUG&host= a &host=a&env='), { filters: [not('level', 'debug'), is('host', 'a')], unknown: [] })
  assert.deepEqual(parseQuery('?hosst=x&not.type=sms&tag=checkout&tag=:x'), { filters: [], unknown: ['hosst', 'not.type'] })
})

test('names and times', () => {
  assert.equal(valueLabel('type', 'smtp'), 'Mail')
  assert.equal(valueLabel('type', 'other'), 'other')
  assert.equal(valueLabel('host', 'sms'), 'sms')
  assert.equal(clock(52.4), '14:52:24')
  assert.equal(clock(0.1), '14:00:06')
})

test('which kind of event a filter leaves out', () => {
  const gone = (hides: boolean) => EVENT_KINDS.filter(k => fate(k.fields, 'host', hides) === 'gone').length
  assert.deepEqual([gone(false), gone(true)], [5, 0])
  assert.equal(fate(['host'], 'host', true), 'compared')
  assert.deepEqual(EVENT_KINDS.filter(k => k.fields.includes('env')).map(k => k.label), ['Sentry errors'])
  for (const { key } of FIELD_COLUMNS) assert.ok(EVENT_KINDS.some(k => k.fields.includes(key)), key)
})

const numbered = (...ids: number[]) => ids.map(id => event({ id }))
const ids = (events: TeamEvent[]) => events.map(e => e.id)

test('a pause holds new events back, going on brings them all', () => {
  const feed = createFeed(numbered(2, 1), [])
  assert.equal(togglePause(feed), '')
  receive(feed, event({ id: 3 }))
  receive(feed, event({ id: 4 }))
  assert.deepEqual([ids(feed.events), ids(feed.waiting)], [[2, 1], [4, 3]])
  assert.equal(togglePause(feed), '2 events came in meanwhile. Here they are.')
  assert.deepEqual([ids(feed.events), feed.waiting], [[4, 3, 2, 1], []])
  togglePause(feed)
  receive(feed, event({ id: 5 }))
  assert.equal(togglePause(feed), '1 event came in meanwhile. Here it is.')
  togglePause(feed)
  assert.equal(togglePause(feed), '')
})

test('the feed does not grow for ever', () => {
  const feed = createFeed([], [])
  for (let id = 1; id <= 70; id++) receive(feed, event({ id }))
  assert.deepEqual([feed.events.length, feed.events[0]!.id], [60, 70])
})

test('on top: three at most, a favorite too, back in its place when released', () => {
  const feed = createFeed(numbered(5, 4, 3, 2, 1), [])
  assert.equal(toggleOnTop(feed, 3), 'Kept on top, and in favorites.')
  assert.deepEqual([ids(feed.onTop), ids(feed.events), feed.favorites], [[3], [5, 4, 2, 1], [3]])
  toggleOnTop(feed, 1)
  toggleOnTop(feed, 5)
  assert.match(toggleOnTop(feed, 2), /^Three events/)
  assert.deepEqual(ids(feed.onTop), [3, 1, 5])
  assert.equal(toggleOnTop(feed, 3), 'Released. It is still a favorite.')
  assert.deepEqual([ids(feed.onTop), ids(feed.events)], [[1, 5], [4, 3, 2]])
  assert.equal(toggleOnTop(feed, 99), '')
  toggleFavorite(feed, 1)
  assert.equal(toggleOnTop(feed, 1), 'Released.')
})

test('Clear leaves favorites only', () => {
  const feed = createFeed(numbered(3, 2, 1), numbered(9))
  assert.equal(toggleFavorite(feed, 2), 'In favorites: Clear leaves it.')
  assert.equal(clear(feed), 'Cleared. Favorites that stayed: 2.')
  assert.deepEqual([ids(feed.events), ids(feed.onTop)], [[2], [9]])
  assert.match(toggleFavorite(feed, 9), /still on top/)
  assert.equal(toggleFavorite(feed, 2), '')
  togglePause(feed)
  receive(feed, event({ id: 10 }))
  assert.equal(clear(feed), 'Cleared. Favorites that stayed: 0.')
  assert.deepEqual([feed.events, feed.onTop, feed.waiting, feed.isPaused], [[], [], [], false])
})

test('P pauses, but not while typing and not with a modifier', () => {
  const key = { key: 'p', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, repeat: false, defaultPrevented: false }
  assert.ok(isPauseKey(key, false))
  assert.ok(isPauseKey({ ...key, key: 'P' }, false))
  assert.ok(!isPauseKey(key, true))
  assert.ok(!isPauseKey({ ...key, key: 'o' }, false))
  for (const held of ['ctrlKey', 'metaKey', 'altKey', 'shiftKey', 'repeat', 'defaultPrevented']) assert.ok(!isPauseKey({ ...key, [held]: true }, false), held)
})
