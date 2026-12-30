// Run: npm run test:videos (node --test). The long videos live in tips (#13617):
// chapters and transcript, the marks for search engines, the links from features.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { FEATURE_VIDEOS, startSecond, VIDEO_TIPS, videoLength, videoSchema, VIDEOS, videoTipsFor } from '../app/data/feature-videos.ts'
import { parseCues, videoChapters } from '../server/lib/captions.ts'
import { sitemapUrl } from '../server/lib/video-sitemap.ts'
import { parseTip, toSummary } from '../server/lib/tips.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const sources = readdirSync(new URL('../content/tips/', import.meta.url)).filter(f => f.endsWith('.md'))
  .map(f => ({ slug: f.slice(0, -3), text: read(`content/tips/${f}`) }))
const tips = sources.map(s => parseTip(s.slug, s.text))
const videoTips = tips.filter(t => t.video)
const chaptersOf = (name: string) => videoChapters(read(`videos/${name}.chapters.vtt`), read(`videos/${name}.en.vtt`))

const LONG = ['ai-agent-calls', 'claude-code-xdebug', 'opentelemetry-php-go', 'stripe-mock-claude-code', 'stripe-webhooks', 'xdebug-docker']

test('every long video has one tip, and stands on no feature page', () => {
  assert.deepEqual(videoTips.map(t => t.video!.name).sort(), LONG)
  for (const name of LONG) assert.ok(!Object.values(FEATURE_VIDEOS).flat().includes(name), name)
})

test('a tip names a known video, and its summary has the length', () => {
  const { slug, text } = sources.find(s => s.slug === 'claude-code-steps-through-php')!
  assert.deepEqual(toSummary(parseTip(slug, text)).video, { name: 'claude-code-xdebug', length: '3:49' })
  assert.throws(() => parseTip(slug, text.replace('video: claude-code-xdebug', 'video: toString')), /video: «toString» is not in VIDEOS/)
  assert.equal(parseTip(slug, text.replace('video: claude-code-xdebug\n', '')).video, null)
})

test('cues: times in seconds, lines joined, entities read', () => {
  const vtt = 'WEBVTT\r\n\r\n1\r\n00:00:01.500 --> 00:00:02.000 align:start\r\nOne\r\ntwo &amp; <i>three</i>\r\n\r\n01:02.000 --> 01:03.000\r\nfour\r\n'
  assert.deepEqual(parseCues(vtt), [{ start: 1.5, end: 2, text: 'One two & three' }, { start: 62, end: 63, text: 'four' }])
})

test('chapters: whole seconds, no two with one start, every spoken word once', () => {
  assert.deepEqual(
    chaptersOf('claude-code-xdebug').slice(1, 3).map(({ title, start, end }) => ({ title, start, end })),
    [{ title: 'Nothing in the log', start: 13, end: 25 }, { title: 'Why not guess?', start: 25, end: 39 }],
  )
  for (const name of LONG) {
    const chapters = chaptersOf(name)
    assert.ok(chapters.every(c => Number.isInteger(c.start) && c.start < c.end && c.text), name)
    assert.equal(new Set(chapters.map(c => c.start)).size, chapters.length, name)
    assert.ok(chapters.at(-1)!.end <= VIDEOS[name]!.seconds, name)
    assert.equal(chapters.map(c => c.text).join(' '), parseCues(read(`videos/${name}.en.vtt`)).map(c => c.text).join(' '), name)
  }
})

const watch = (slug: string) => {
  const tip = tips.find(t => t.slug === slug)!
  return { video: VIDEOS[tip.video!.name]!, page: { title: tip.title, path: `/tips/${slug}`, chapters: chaptersOf(tip.video!.name) } }
}

test('the mark of a tip’s video: the name of the page, a clip per chapter', () => {
  const { video, page } = watch('claude-code-steps-through-php')
  const schema = videoSchema(video, 'https://buggregator.dev', page)
  assert.equal(schema.name, 'Claude Code sets a breakpoint and steps through PHP')
  assert.equal(schema.hasPart?.length, page.chapters.length)
  assert.deepEqual(schema.hasPart?.[2], {
    '@type': 'Clip', 'name': 'Why not guess?', 'startOffset': 25, 'endOffset': 39,
    'url': 'https://buggregator.dev/tips/claude-code-steps-through-php?t=25',
  })
  assert.ok(!('hasPart' in videoSchema(video, 'https://buggregator.dev')))
})

test('the sitemap says the same as the mark, with its texts escaped', () => {
  const { video, page } = watch('claude-code-steps-through-php')
  const xml = sitemapUrl('https://buggregator.dev', page.path, { video: { ...video, description: 'a & b <c> "d" \'e\'' }, title: page.title })
  assert.equal(xml, '<url><loc>https://buggregator.dev/tips/claude-code-steps-through-php</loc><video:video>'
    + '<video:thumbnail_loc>https://buggregator.dev/videos/claude-code-xdebug-poster.jpg</video:thumbnail_loc>'
    + '<video:title>Claude Code sets a breakpoint and steps through PHP</video:title>'
    + '<video:description>a &amp; b &lt;c&gt; &quot;d&quot; &apos;e&apos;</video:description>'
    + '<video:content_loc>https://buggregator.dev/videos/claude-code-xdebug.mp4</video:content_loc>'
    + '<video:player_loc>https://www.youtube.com/embed/-wvS0voh83Y</video:player_loc>'
    + '<video:duration>229</video:duration>'
    + '<video:publication_date>2026-12-27T12:00:00+04:00</video:publication_date></video:video></url>')
  assert.equal(sitemapUrl('https://buggregator.dev', '/tips'), '<url><loc>https://buggregator.dev/tips</loc></url>')
})

test('?t= is a second of the video, anything else its beginning', () => {
  assert.equal(startSecond('25', 229), 25)
  for (const wrong of [undefined, null, '', '-1', '1.5', '229', '9999', 'x', ['25', '30']]) assert.equal(startSecond(wrong, 229), 0)
})

test('feature pages lead to the tips of the long videos', () => {
  const links = (path: string) => videoTipsFor(path).map(l => `${l.to} ${l.text}`)
  const stripe = '/tips/stripe-idempotency-key-double-charge Video, 3:17: Claude Code mocks Stripe and finds a double charge'
  assert.deepEqual(links('/features/mcp-api'), ['/tips/claude-code-steps-through-php Video, 3:49: Claude Code sets a breakpoint and steps through PHP', stripe])
  assert.deepEqual(links('/features/mock-server'), [stripe])
  assert.deepEqual(links('/features/xdebug').map(l => l.split(' ')[0]), ['/tips/xdebug-could-not-connect-docker', '/tips/claude-code-steps-through-php'])
  assert.deepEqual(links('/features/opentelemetry'), links('/features/traces'))
  assert.deepEqual(links('/features/sms'), [])
  // Every link opens a tip with that video, and every video tip is reached.
  const all = Object.values(VIDEO_TIPS).flat()
  for (const { tip, video } of all) assert.equal(videoTips.find(t => t.slug === tip)?.video?.name, video, tip)
  assert.deepEqual([...new Set(all.map(l => l.video))].sort(), LONG)
})

test('every page with links to video tips shows them', () => {
  const block = read('app/components/features/page/FeatureVideoBlock.vue')
  assert.match(block, /<VideoTipLinks /)
  for (const path of Object.keys(VIDEO_TIPS)) {
    assert.match(read(`app/pages${path}.vue`), FEATURE_VIDEOS[path] ? /<FeatureVideoBlock / : /<VideoTipLinks /, path)
  }
})

test('«(video, 3:57)» beside a link is the length of that tip’s video', () => {
  let count = 0
  for (const { slug, text } of sources) {
    for (const [, to, length] of text.matchAll(/\]\(\/tips\/([\w-]+)\) \(video, (\d+:\d\d)\)/g)) {
      const name = videoTips.find(t => t.slug === to)?.video?.name
      assert.ok(name, `${slug}: /tips/${to} has no video`)
      assert.equal(length, videoLength(VIDEOS[name]!.seconds), slug)
      count++
    }
  }
  assert.equal(count, 11)
})

test('a chapter stops the glide of the page before it brings the player into view', () => {
  const playFrom = read('app/components/features/FeatureHeroVideo.vue').split('const playFrom')[1]!
  assert.match(playFrom, /^[^}]*scrollTo\(\{ top: window\.scrollY \+ 1, behavior: 'instant' \}\)\s+frame\.value\?\.scrollIntoView/)
})
