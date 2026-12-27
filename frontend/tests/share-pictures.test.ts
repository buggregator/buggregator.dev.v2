// Run: npm run test:share (node --test). The picture a chat shows for a link of ours
// (og:image): every page of the sitemap has one, drawn by scripts/share/.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { sharePicture } from '../app/composables/useSharePicture.ts'
import { cards } from '../scripts/share/pages.ts'

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

// The route is a Nitro file: its wrapper is a global there.
Object.assign(globalThis, { defineEventHandler: (handler: unknown) => handler })
const { SITEMAP_PAGES } = await import('../server/routes/sitemap.xml.ts')
const articles = (dir: string) => readdirSync(join(root, 'content', dir)).filter(f => f.endsWith('.md')).map(f => `/${dir}/${f.replace(/\.md$/, '')}`)
const pages: string[] = [...SITEMAP_PAGES, ...articles('tips'), ...articles('cases')]

// The size from the JPEG frame header (SOF0..SOF2).
function jpegSize(buf: Buffer): [number, number] {
  let i = 2
  while (i < buf.length) {
    const marker = buf[i + 1]!
    if (marker >= 0xc0 && marker <= 0xc2) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)]
    i += 2 + buf.readUInt16BE(i + 2)
  }
  throw new Error('no frame header')
}

test('a page finds its picture by its path; /ru and /es take the English one', () => {
  assert.equal(sharePicture('/'), '/og/home.jpg')
  assert.equal(sharePicture('/ru'), '/og/home.jpg')
  assert.equal(sharePicture('/es/sponsors/'), '/og/sponsors.jpg')
  assert.equal(sharePicture('/features/sms'), '/og/features/sms.jpg')
  assert.equal(sharePicture('/tips/local-request-bin/'), '/og/tips/local-request-bin.jpg')
  assert.equal(sharePicture('/cases'), '/og/cases.jpg')
  assert.equal(sharePicture('/a-new-page'), '/og/common.jpg')
})

test('every page of the sitemap has its own picture', () => {
  const missing = pages.filter(p => sharePicture(p) === '/og/common.jpg' || !existsSync(join(root, 'public', sharePicture(p))))
  const names = missing.map(p => p.split('/').pop()).join(' ')
  assert.equal(missing.length, 0, `no share picture: ${missing.join(', ')}
Draw and commit it (a feature first needs a line in PROMISES of scripts/share/pages.ts):
  CHROME_PATH=/path/to/chrome npm run share -- ${names}`)
})

test('every feature has its promise on the picture', () => {
  const silent = cards().filter(c => c.kind === 'feature' && !c.promise).map(c => c.path)
  assert.deepEqual(silent, [], 'add a line to PROMISES of scripts/share/pages.ts')
})

test('public/og holds the drawn pictures and nothing else: 1200×630, at most 150 KB', () => {
  const files = readdirSync(join(root, 'public/og'), { recursive: true, withFileTypes: true })
    .filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(join(root, 'public/').length))
  assert.deepEqual(files.sort(), cards().filter(c => c.site === 'site').map(c => c.file).sort())
  for (const f of files) {
    assert.deepEqual(jpegSize(readFileSync(join(root, 'public', f))), [1200, 630], f)
    assert.ok(statSync(join(root, 'public', f)).size <= 150 * 1024, `${f} is over 150 KB`)
  }
})

test('every page sets its picture itself, so the 404 page has none', () => {
  const files = (readdirSync(join(root, 'app/pages'), { recursive: true }) as string[]).filter(f => f.endsWith('.vue'))
  for (const f of files) assert.match(read(`app/pages/${f}`), /\b(useSharePicture|useFeatureHead)\(/, f)
  assert.match(read('app/components/features/page/useFeatureHead.ts'), /\buseSharePicture\(/)
  for (const f of ['nuxt.config.ts', 'app/error.vue', 'app/layouts/landing.vue', 'app/composables/useSiteHead.ts']) {
    assert.doesNotMatch(read(f), /og:image|ogImage|twitter:image|twitterImage|useSharePicture/, f)
  }
})

test('the old address of the picture still answers: other sites show it', () => {
  assert.ok(existsSync(join(root, 'public/buggregator.png')))
})
