// Run: npm run test:features (node --test). The features menu, its icons and
// the places a page must be listed in (#12095).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { FEATURE_MENU_COLUMNS, FEATURE_PAGES, FEATURE_RELEASE, type FeatureId } from '../app/data/features.ts'
import { FEATURE_ICONS, SITE_ICONS } from '../app/data/feature-icons.ts'
import { FEATURE_LINES } from '../app/data/feature-lines.ts'
import { featureVideosFor } from '../app/data/feature-videos.ts'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const pages = Object.values(FEATURE_PAGES)

test('every page has an icon of its own', () => {
  assert.equal(new Set(pages.map(p => p.icon)).size, pages.length)
  assert.equal(new Set(pages.map(p => FEATURE_ICONS[p.icon])).size, pages.length)
})

test('no shared icon is written twice: merges of the pages do that', () => {
  const names = [...read('app/data/feature-icons.ts').matchAll(/^  '([^']+)':/gm)].map(m => m[1])
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [])
})

test('the menu shows every page once, and only pages that exist', () => {
  const ids = FEATURE_MENU_COLUMNS.flat().flatMap(g => g.features)
  assert.deepEqual([...ids].sort(), (Object.keys(FEATURE_PAGES) as FeatureId[]).sort())
  for (const { to } of pages) assert.ok(existsSync(new URL(`../app/pages${to}.vue`, import.meta.url)), to)
})

// The menu of all 28 pages, as agreed (#12159, #12160). A page that is not
// built yet has no entry; when it comes, it takes its place in this order.
const AGREED_MENU = [
  [
    ['errors', 'Sentry', 'OpenTelemetry', 'Traces', 'Request timeline', 'CSP reports'],
    ['perf', 'Profiler', 'Inspector', 'Metrics', 'Xdebug'],
  ],
  [
    ['http', 'HTTP dumps', 'HTTP proxy', 'Mock server'],
    ['logs', 'Dumps (Ray, VarDumper)', 'HTML pages', 'Logs', 'Queue jobs', 'Cron monitoring'],
  ],
  [
    ['mail', 'Email testing', 'SMS testing', 'Broadcast events'],
    ['agents', 'LLM calls', 'MCP & API', 'Testing API', 'Plugins'],
    ['team', 'Feed filters', 'For a team', 'Webhooks', 'JetBrains plugin'],
  ],
]

test('the menu has the agreed groups and order', () => {
  const built = new Set(pages.map(p => p.label))
  const agreed = AGREED_MENU.map(column => column.map(([id, ...labels]) => [id, ...labels.filter(l => built.has(l))]))
  assert.deepEqual(FEATURE_MENU_COLUMNS.map(column => column.map(g => [g.id, ...g.features.map(f => FEATURE_PAGES[f].label)])), agreed)
  assert.equal(AGREED_MENU.flat().flatMap(([, ...labels]) => labels).length, 28)
})

test('NEW marks and the «What\'s new» link speak about one release, 2.24.0', () => {
  assert.equal(FEATURE_RELEASE.version, '2.24.0')
  assert.equal(FEATURE_RELEASE.url, `https://github.com/buggregator/server/releases/tag/v${FEATURE_RELEASE.version}`)
  // Plugins; the calendar and the watch of a mail.
  assert.deepEqual(pages.filter(p => p.isNew).map(p => p.label).sort(), ['Email testing', 'Plugins'])
})

test('every feature page is in the menu and the sitemap', () => {
  const files = readdirSync(new URL('../app/pages/features', import.meta.url)).map(f => `/features/${f.replace('.vue', '')}`)
  assert.deepEqual(files.sort(), pages.map(p => p.to).sort())
  const sitemap = read('server/routes/sitemap.xml.ts')
  for (const { to } of pages) {
    assert.ok(sitemap.includes(`'${to}'`), `sitemap: ${to}`)
  }
})

test('every feature page says in a line of its own what Buggregator is (#13606)', () => {
  assert.deepEqual(Object.keys(FEATURE_LINES).sort(), Object.keys(FEATURE_PAGES).sort())
  const lines = Object.values(FEATURE_LINES)
  assert.equal(new Set(lines).size, lines.length)
  for (const line of lines) {
    assert.match(line, /Buggregator/)
    assert.match(line, /\bfree\b/i, line)
    assert.match(line, /open[ -]source/i, line)
    assert.doesNotMatch(line, / [—–] /, line)
    assert.ok(line.length <= 135, `${line.length}: ${line}`)
  }
})

test('group titles exist in every language', () => {
  for (const locale of ['en', 'ru', 'es']) {
    const { groups } = JSON.parse(read(`i18n/locales/${locale}.json`)).featureMenu
    for (const { id } of FEATURE_MENU_COLUMNS.flat()) assert.ok(groups[id], `${locale}: ${id}`)
  }
})

test('the SMS page has no example that does not work', () => {
  assert.doesNotMatch(read('app/pages/features/sms.vue'), /(?:twilio|vonage):\/\/|_DSN/)
})

test('styles of a page are in its <style>: a script import is missing from the server HTML', () => {
  for (const { to } of pages) assert.doesNotMatch(read(`app/pages${to}.vue`), /^import .*\.css'/m, to)
})

test('no text denies OTLP metrics or gRPC, accepted since 2.23.0', () => {
  const tips = readdirSync(new URL('../content/tips', import.meta.url)).map(f => `content/tips/${f}`)
  const texts = [...tips, ...pages.map(p => `app/pages${p.to}.vue`), ...['en', 'ru', 'es'].map(l => `i18n/locales/${l}.json`)]
  for (const path of texts) {
    assert.doesNotMatch(read(path), /not accept[^.]*(?:gRPC|metrics)|metrics[^.]*not accepted|Not accepted: gRPC|no gRPC port|not metrics|not take metrics|Не принимаются: gRPC|No se aceptan: gRPC/i, path)
  }
})

test('the Docker commands of the site publish the OTLP ports, as the docs do', () => {
  for (const path of ['i18n/locales/en.json', 'i18n/locales/ru.json', 'i18n/locales/es.json']) {
    assert.match(read(path), /-p 127\.0\.0\.1:4317:4317 -p 127\.0\.0\.1:4318:4318 ghcr\.io/, path)
  }
  // FeatureSetupSteps makes the command of these ports.
  assert.match(read('app/pages/tips/[slug].vue'), /:ports="\[[^\]]*4317, 4318\]"/)
})

test('every path of an icon is a path', () => {
  for (const [name, svg] of Object.entries(SITE_ICONS)) {
    for (const [, d] of svg.matchAll(/ d="([^"]*)"/g)) assert.match(d!, /^[Mm]/, name)
  }
})

test('no v-show in a v-for over a constant: Vue never updates it', () => {
  const dir = new URL('../app/components/features/', import.meta.url)
  for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.vue'))) {
    for (const [tag] of readFileSync(new URL(file, dir), 'utf8').matchAll(/<\w+\s[^>]*v-for="[^"]*? in [A-Z][A-Z_]*"[^>]*>/g)) {
      assert.doesNotMatch(tag, /v-show/, file)
    }
  }
})

// One look on all pages (#12308): the rules a new page would break first.
const partsOf = (dir: string) => readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true, encoding: 'utf8' })
  .filter(f => f.endsWith('.vue')).map(f => `${dir}/${f}`)

test('the ground of a section comes from its place; one on a page, with the screens, is blue', () => {
  const tones = (f: string) => [...read(f).matchAll(/<FeatureSection\b[^>]*\btone="(\w+)"/g)].map(m => m[1])
  // Blue is the block with the real screens: one on a page.
  for (const f of partsOf('app/pages/features')) assert.deepEqual(tones(f), ['blue'], f)
  assert.deepEqual(partsOf('app/components/features').filter(f => tones(f).length), [])
})

test('every hero starts at the same height', () => {
  const heroes = partsOf('app/components/features').filter(f => /\/[\w-]+\/\w+Hero\.vue$/.test(f) && read(f).includes('<FeatureIntro'))
  assert.ok(heroes.length >= 26)
  assert.deepEqual(heroes.filter(f => !read(f).includes('padding: var(--feature-hero-top) 0')), [])
  assert.deepEqual(heroes.filter(f => /hero \{[^}]*padding(-top)?: \d/.test(read(f))), [])
})

test('the second button of a hero has a place to go: the video or the screens', () => {
  const shown = pages.filter(p => read(`app/pages${p.to}.vue`).includes('FeatureSetupSteps'))
  for (const { to } of shown) {
    const page = read(`app/pages${to}.vue`)
    // The page and the parts it is made of.
    const parts = [...page.matchAll(/from '~\/(components\/features\/[^']+\.vue)'/g)].map(m => read(`app/${m[1]}`))
    assert.ok(featureVideosFor(to).length || [page, ...parts].some(t => t.includes('id="screen"')), to)
  }
})
