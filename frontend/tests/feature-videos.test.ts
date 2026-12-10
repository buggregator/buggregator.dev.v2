// Run: npm run test:videos (node --test). Video guides in feature heroes (#9501).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { FEATURE_VIDEOS, featureVideoFor, videoFiles, videoLength, videoSchema } from '../app/data/feature-videos.ts'

const siteDir = fileURLToPath(new URL('..', import.meta.url))
const pagesDir = fileURLToPath(new URL('../app/pages', import.meta.url))

test('a page finds its video by path, with or without a locale prefix or trailing slash', () => {
  assert.equal(featureVideoFor('/features/sentry')?.name, 'errors')
  assert.equal(featureVideoFor('/features/sentry/')?.name, 'errors')
  assert.equal(featureVideoFor('/ru/features/sentry')?.name, 'errors')
  assert.equal(featureVideoFor('/features/sentry?x=1#setup')?.name, 'errors')
  assert.equal(featureVideoFor('/features/profiler'), undefined)
  assert.equal(featureVideoFor('/features/sentry-old'), undefined)
})

test('every video in the config points at an existing page and has all its files', () => {
  for (const [path, video] of Object.entries(FEATURE_VIDEOS)) {
    assert.ok(existsSync(`${pagesDir}${path}.vue`), `no page for ${path}`)
    for (const file of Object.values(videoFiles(video.name))) {
      assert.ok(existsSync(`${siteDir}${file}`), `missing ${file}`)
    }
  }
})

test('length reads as minutes and seconds', () => {
  assert.equal(videoLength(84), '1:24')
  assert.equal(videoLength(109), '1:49')
  assert.equal(videoLength(5), '0:05')
})

test('the schema gives absolute links and an ISO duration', () => {
  const schema = videoSchema(FEATURE_VIDEOS['/features/sentry'], 'https://buggregator.dev')
  assert.equal(schema['@type'], 'VideoObject')
  assert.equal(schema.contentUrl, 'https://buggregator.dev/videos/errors.mp4')
  assert.equal(schema.thumbnailUrl, 'https://buggregator.dev/videos/errors-poster.jpg')
  assert.equal(schema.duration, 'PT1M24S')
})
