// Run: npm run test:videos (node --test). Video guides in feature heroes (#9501).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FEATURE_VIDEOS, HOME_VIDEO, VIDEOS, featureVideosFor, videoFiles, videoLength, videoSchema } from '../app/data/feature-videos.ts'

const siteDir = fileURLToPath(new URL('..', import.meta.url))
const pagesDir = fileURLToPath(new URL('../app/pages', import.meta.url))

test('a page finds its video by path, with or without a locale prefix or trailing slash', () => {
  const names = (path: string) => featureVideosFor(path).map(v => v.name)
  // Any page of the map will do: its line may change with its video.
  const [page, videos] = Object.entries(FEATURE_VIDEOS)[0]!
  for (const path of [page, `${page}/`, `/ru${page}`, `${page}?x=1#setup`]) assert.deepEqual(names(path), videos)
  assert.deepEqual(names('/features/sms'), ['sms'])
  // The short guide of the page first, a long video after it.
  assert.deepEqual(names('/features/xdebug'), ['xdebug', 'xdebug-docker'])
  assert.deepEqual(names('/features/http-dumps'), ['http-dumps', 'stripe-webhooks'])
  assert.deepEqual(names('/features/mcp-api'), ['ai-agents', 'claude-code-xdebug'])
  assert.deepEqual(names('/features/llm-calls'), ['llm-calls', 'ai-agent-calls'])
  assert.deepEqual(names('/features/traces'), ['traces', 'opentelemetry-php-go'])
  assert.deepEqual(names('/features/dumps'), ['var-dumps', 'ray'])
  assert.deepEqual(names('/features/inspector'), ['inspector'])
  assert.deepEqual(names('/features/profiler'), ['profiler'])
  assert.deepEqual(names('/features/ide-integration'), [])
  assert.deepEqual(names(`${page}-old`), [])
  assert.deepEqual(names('/features/metrics'), ['metrics'])
})

test('a page gets its videos in the order of the map', () => {
  for (const [path, names] of Object.entries(FEATURE_VIDEOS)) assert.deepEqual(featureVideosFor(path).map(v => v.name), names)
})

test('every page in the map exists and names known videos', () => {
  for (const [path, names] of Object.entries(FEATURE_VIDEOS)) {
    assert.ok(existsSync(`${pagesDir}${path}.vue`), `no page for ${path}`)
    assert.ok(names.length > 0, `no videos for ${path}`)
    for (const name of names) assert.ok(VIDEOS[name], `unknown video ${name} on ${path}`)
  }
})

test('every video has all its files', () => {
  for (const [key, video] of Object.entries(VIDEOS)) {
    assert.equal(video.name, key)
    for (const file of Object.values(videoFiles(video.name))) {
      assert.ok(existsSync(`${siteDir}${file}`), `missing ${file}`)
    }
  }
})

test('the home page tour is a known video that no feature page repeats', () => {
  assert.equal(HOME_VIDEO, 'overview')
  assert.ok(VIDEOS[HOME_VIDEO])
  for (const names of Object.values(FEATURE_VIDEOS)) assert.ok(!names.includes(HOME_VIDEO))
})

test('length reads as minutes and seconds', () => {
  assert.equal(videoLength(84), '1:24')
  assert.equal(videoLength(109), '1:49')
  assert.equal(videoLength(5), '0:05')
})

test('the schema gives absolute links and an ISO duration', () => {
  const schema = videoSchema(VIDEOS.errors, 'https://buggregator.dev')
  assert.equal(schema['@type'], 'VideoObject')
  assert.equal(schema.contentUrl, 'https://buggregator.dev/videos/errors.mp4')
  assert.equal(schema.thumbnailUrl, 'https://buggregator.dev/videos/errors-poster.jpg')
  assert.equal(schema.duration, 'PT1M5S')
  // With a time zone: without one Google takes that of its own robot.
  assert.equal(schema.uploadDate, '2026-12-24T12:00:00+04:00')
})

test('the schema names the player of a video on YouTube, beside our file', () => {
  const schema = videoSchema({ ...VIDEOS.errors!, youtube: 'abc_DEF-123' }, 'https://buggregator.dev')
  assert.equal(schema.embedUrl, 'https://www.youtube.com/embed/abc_DEF-123')
  assert.equal(schema.contentUrl, 'https://buggregator.dev/videos/errors.mp4')
  assert.ok(!('embedUrl' in videoSchema({ ...VIDEOS.errors!, youtube: undefined }, 'https://buggregator.dev')))
})

// Not uploaded yet: YouTube takes a few videos a day. Empty this list with their ids.
const WAITS_FOR_YOUTUBE = ['xdebug', 'profiler']

test('every video a visitor can open plays on YouTube, but those that wait for the upload', () => {
  const shown = [HOME_VIDEO, ...Object.values(FEATURE_VIDEOS).flat()]
  assert.deepEqual(shown.filter(name => !VIDEOS[name]!.youtube).sort(), [...WAITS_FOR_YOUTUBE].sort())
})

test('YouTube ids are whole and each stands once', () => {
  const ids = Object.values(VIDEOS).flatMap(v => v.youtube ?? [])
  for (const id of ids) assert.match(id, /^[\w-]{11}$/)
  assert.equal(new Set(ids).size, ids.length)
})
