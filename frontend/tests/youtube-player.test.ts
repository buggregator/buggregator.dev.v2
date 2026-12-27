// Run: npm run test:videos (node --test). The YouTube player (#13216): its
// address, its messages, and that nothing of YouTube is asked before a click.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { GREETING, playerNews, playerUrl, seekWords } from '../app/shared/lib/youtube/player.ts'

const root = new URL('../', import.meta.url)

test('the player starts at once, without cookies, in the language of the page', () => {
  const url = new URL(playerUrl('abc_DEF-123', 'ru', 'https://buggregator.dev'))
  assert.equal(url.origin + url.pathname, 'https://www.youtube-nocookie.com/embed/abc_DEF-123')
  const { autoplay, rel, hl, cc_lang_pref, cc_load_policy, enablejsapi, origin } = Object.fromEntries(url.searchParams)
  assert.deepEqual(
    { autoplay, rel, hl, cc_lang_pref, cc_load_policy, enablejsapi, origin },
    { autoplay: '1', rel: '0', hl: 'ru', cc_lang_pref: 'ru', cc_load_policy: '1', enablejsapi: '1', origin: 'https://buggregator.dev' },
  )
})

test('the player starts at a second, and goes to another one', () => {
  assert.equal(new URL(playerUrl('abc_DEF-123', 'en', 'https://buggregator.dev', 25)).searchParams.get('start'), '25')
  assert.equal(new URL(playerUrl('abc_DEF-123', 'en', 'https://buggregator.dev')).searchParams.has('start'), false)
  assert.deepEqual(seekWords(39).map(m => JSON.parse(m)).map(m => [m.event, m.func, m.args]), [
    ['command', 'seekTo', [39, true]],
    ['command', 'playVideo', []],
  ])
})

test('the page listens first, then asks for errors and states', () => {
  const said = GREETING.map(m => JSON.parse(m))
  assert.equal(said[0].event, 'listening')
  assert.deepEqual(said.slice(1).map(m => m.args[0]), ['onError', 'onStateChange'])
})

test('the messages of the player', () => {
  const news = (message: unknown) => playerNews(JSON.stringify(message))
  assert.equal(news({ event: 'onReady', info: null }), 'answer')
  assert.equal(news({ event: 'initialDelivery', info: { playerState: -1 } }), 'answer')
  assert.equal(news({ event: 'infoDelivery', info: { playerState: 1 } }), 'playing')
  assert.equal(news({ event: 'infoDelivery', info: { currentTime: 2 } }), 'answer')
  assert.equal(news({ event: 'onStateChange', info: 3 }), 'buffering')
  assert.equal(news({ event: 'onStateChange', info: 2 }), 'paused')
  assert.equal(news({ event: 'onError', info: 150 }), 'error')
})

test('anything else is not the player', () => {
  for (const data of [undefined, null, {}, '', 'hello', 'null', '1', '{"a":1}']) assert.equal(playerNews(data), null)
})

test('one component only has the frame of YouTube, nothing connects to it ahead', () => {
  const files = globSync('app/**/*.{vue,ts}', { cwd: root })
  const read = (f: string) => readFileSync(new URL(f, root), 'utf8')
  assert.deepEqual(files.filter(f => read(f).includes('playerUrl(')).sort(), [
    'app/components/features/YouTubeFrame.vue',
    'app/shared/lib/youtube/player.ts',
  ])
  assert.deepEqual(files.filter(f => /(preconnect|dns-prefetch)[^\n]*(youtube|ytimg|google)/i.test(read(f))), [])
})
