// Run: npm run test:picture (node --test). The words of the
// 404 page and the home og:image; the old workshop picture stays gone (#12344).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const locale = (code: string) => JSON.parse(readFileSync(join(root, 'i18n/locales', `${code}.json`), 'utf8'))

test('the 404 page and the share picture speak en, ru and es', () => {
  for (const code of ['en', 'ru', 'es']) {
    const l = locale(code)
    for (const key of ['title', 'line', 'home', 'docs', 'catch', 'caught', 'errorTitle', 'errorLine']) {
      assert.ok(l.notFound?.[key], `${code}: notFound.${key}`)
    }
    assert.ok(l.seo.home.imageAlt, `${code}: seo.home.imageAlt`)
  }
  assert.equal(locale('en').notFound.title, 'Bug not found')
})

test('the workshop with beetles is nowhere on the site', () => {
  assert.equal(existsSync(join(root, 'public/img/assembly-line')), false)
  for (const f of ['app/error.vue', 'app/pages/index.vue', 'scripts/home-og-image.ts']) {
    assert.doesNotMatch(readFileSync(join(root, f), 'utf8'), /assembly-?line/i, f)
  }
})

test('the marks on the aeroplane of 404 are the logo itself, beetle included', () => {
  const shapes = (f: string) => [...readFileSync(join(root, f), 'utf8').matchAll(/\sd="([^"]+)"/g)].map(m => m[1])
  const logo = shapes('public/brand/logo-mark.svg')
  assert.equal(logo.length, 4)
  assert.deepEqual(shapes('app/components/brand/BrandMark.vue'), logo)
  // As an <img> the beetle of the logo turned black and only the braces were seen.
  assert.doesNotMatch(readFileSync(join(root, 'app/components/brand/BugYard.vue'), 'utf8'), /<img/)
})

// The size from the JPEG frame header (SOF0..SOF2).
function jpegSize(buf: Buffer): [number, number] {
  let i = 2
  while (i < buf.length) {
    const marker = buf[i + 1]!
    const len = buf.readUInt16BE(i + 2)
    if (marker >= 0xc0 && marker <= 0xc2) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)]
    i += 2 + len
  }
  throw new Error('no frame header')
}

test('the home og:image is a 1200×630 JPEG and the page points at it', () => {
  assert.deepEqual(jpegSize(readFileSync(join(root, 'public/og/home.jpg'))), [1200, 630])
  const page = readFileSync(join(root, 'app/pages/index.vue'), 'utf8')
  assert.match(page, /ogImage: `\$\{siteUrl\}\/og\/home\.jpg`/)
  assert.match(page, /twitterImage: `\$\{siteUrl\}\/og\/home\.jpg`/)
})
