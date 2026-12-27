// Run: npm run test:tips (node --test, no test framework needed).
// Covers the tip parser and checks every real file in content/tips.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { colourCode,
  parseTip, splitBody, sortNewestFirst, checkRelated, featureKey, countWords, tipImages,
} from '../server/lib/tips.ts'

const here = import.meta.dirname
const fixture = readFileSync(join(here, 'fixtures/tips/laravel-mail-to-local-inbox.md'), 'utf8')

test('parses frontmatter into the tip fields', () => {
  const tip = parseTip('laravel-mail-to-local-inbox', fixture)
  assert.equal(tip.title, 'Laravel mail to a local inbox, three .env lines')
  assert.equal(tip.feature, 'Mail')
  assert.equal(tip.featurePage, '/features/email-testing')
  assert.equal(tip.requires, null)
  assert.deepEqual(tip.related, ['symfony-mailer-to-local-inbox'])
  assert.deepEqual(tip.checked, { date: '2026-11-10', version: 'v2.8.0' })
  // No `published`: the checked date stands in.
  assert.equal(tip.published, '2026-11-10')
  assert.equal(tip.modified, '2026-11-10')
})

test('the answer is the text before the first ## heading; sections follow in order', () => {
  const tip = parseTip('laravel-mail-to-local-inbox', fixture)
  assert.match(tip.answerHtml, /^<p>Set three lines in <code>.env<\/code>/)
  assert.deepEqual(tip.sections.map(s => s.title), ['Steps', 'Why it works'])
  assert.match(tip.sections[0]!.html, /<h3>1\. Point the mailer at Buggregator<\/h3>/)
})

test('a ## line inside a code fence does not start a section', () => {
  const { sections } = splitBody('Answer.\n\n## Steps\n\n```md\n## not a heading\n```\n')
  assert.equal(sections.length, 1)
  assert.match(sections[0]!.markdown, /## not a heading/)
})

test('code blocks get a language label, a copy button and line colours', () => {
  const html = parseTip('laravel-mail-to-local-inbox', fixture).sections[0]!.html
  assert.match(html, /<span class="tip-code-lang">dotenv<\/span>/)
  assert.match(html, /<button type="button" class="tip-copy" data-copy>Copy<\/button>/)
  assert.match(html, /<span class="tip-c-comment"># .env<\/span>/)
  assert.match(html, /<span class="tip-c-key">MAIL_PORT<\/span>=<span class="tip-c-value">1025<\/span>/)
})

test('external links open in a new tab, raw HTML is escaped', () => {
  const src = fixture.replace('Buggregator listens', '<script>x</script> Buggregator listens')
  const tip = parseTip('laravel-mail-to-local-inbox', src)
  assert.match(tip.sections[0]!.html, /<a href="http:\/\/127.0.0.1:8000" target="_blank" rel="noopener">UI<\/a>/)
  assert.doesNotMatch(tip.sections[1]!.html, /<script>/)
})

test('a screenshot opens full size, loads lazily and keeps its box (no layout shift)', () => {
  const src = fixture.replace('## Why it works', '![The mail view](/img/tips/laravel-mail-to-local-inbox.webp)\n\n## Why it works')
  const html = parseTip('laravel-mail-to-local-inbox', src).sections[0]!.html
  assert.match(html, /<a class="tip-shot" href="\/img\/tips\/laravel-mail-to-local-inbox.webp" target="_blank" rel="noopener">/)
  assert.match(html, /<img src="\/img\/tips\/laravel-mail-to-local-inbox.webp" alt="The mail view" width="1280" height="760" loading="lazy" decoding="async">/)
  assert.deepEqual(tipImages(src), [{ src: '/img/tips/laravel-mail-to-local-inbox.webp', alt: 'The mail view', sizes: [] }])
  // On a phone the shot is small: a hint (hidden from screen readers, the alt names the link).
  assert.match(html, /<span class="tip-shot-hint" aria-hidden="true">Tap to enlarge<\/span><\/a>/)
})

test('a screenshot may name its own size, and one of a phone screen', () => {
  const src = fixture.replace('## Why it works', '![The job](/img/cases/job.webp "1440x900 780x1500")\n\n## Why it works')
  const html = parseTip('laravel-mail-to-local-inbox', src).sections[0]!.html
  assert.match(html, /<source media="\(max-width: 639px\)" srcset="\/img\/cases\/job-390.webp" width="780" height="1500">/)
  assert.match(html, /<img src="\/img\/cases\/job.webp" alt="The job" width="1440" height="900"/)
})

test('an image without alt text is refused', () => {
  const src = fixture.replace('## Why it works', '![](/img/tips/x.webp)\n\n## Why it works')
  assert.throws(() => parseTip('laravel-mail-to-local-inbox', src), /image \/img\/tips\/x.webp: alt text required/)
})

test('lists every frontmatter problem at once', () => {
  const bad = fixture
    .replace('slug: laravel-mail-to-local-inbox', 'slug: other-slug')
    .replace('feature: Mail', 'feature: Email')
    .replace('requires: null', 'requires: 2.6')
  assert.throws(() => parseTip('laravel-mail-to-local-inbox', bad), (e: Error) => {
    assert.match(e.message, /differs from the file name/)
    assert.match(e.message, /feature: «Email»/)
    assert.match(e.message, /requires: «2.6»/)
    return true
  })
})

test('feature_page and query may be null', () => {
  const src = fixture.replace('feature_page: /features/email-testing', 'feature_page: null').replace('query: laravel mailpit', 'query: null')
  assert.equal(parseTip('laravel-mail-to-local-inbox', src).featurePage, null)
})

test('a title over 60 chars is refused', () => {
  const bad = fixture.replace(/^title: .*$/m, `title: ${'x'.repeat(61)}`)
  assert.throws(() => parseTip('laravel-mail-to-local-inbox', bad), /title: 61 chars, max 60/)
})

test('newest first, same day by title', () => {
  const t = (slug: string, title: string, published: string) =>
    ({ slug, title, published, description: '', feature: 'Mail' as const, featurePage: '', requires: null, modified: published })
  const sorted = sortNewestFirst([t('a', 'B', '2026-11-01'), t('b', 'A', '2026-11-01'), t('c', 'C', '2026-11-05')])
  assert.deepEqual(sorted.map(s => s.slug), ['c', 'b', 'a'])
})

test('related slugs must exist', () => {
  const tip = parseTip('laravel-mail-to-local-inbox', fixture)
  assert.deepEqual(checkRelated([tip]), ['tip laravel-mail-to-local-inbox: related «symfony-mailer-to-local-inbox» does not exist'])
})

test('feature keys are URL-safe', () => {
  assert.equal(featureKey('Mock server'), 'mock-server')
  assert.equal(featureKey('MCP'), 'mcp')
})

test('word count skips code', () => {
  assert.equal(countWords('One two.\n\n```\nA B C D\n```\nthree'), 3)
})

// Content guard: every published tip must parse and link only to real tips.
const contentDir = join(here, '../content/tips')
const files = existsSync(contentDir) ? readdirSync(contentDir).filter(f => f.endsWith('.md')) : []

test(`content/tips: ${files.length} file(s) parse and link correctly`, () => {
  const errors: string[] = []
  const tips = files.flatMap((f) => {
    try {
      return [parseTip(f.replace(/\.md$/, ''), readFileSync(join(contentDir, f), 'utf8'))]
    } catch (e) {
      errors.push((e as Error).message)
      return []
    }
  })
  errors.push(...checkRelated(tips))
  // Every screenshot a tip shows is in public/.
  for (const f of files) {
    for (const img of tipImages(readFileSync(join(contentDir, f), 'utf8'))) {
      if (!existsSync(join(here, '../public', img.src))) errors.push(`${f}: image ${img.src} is not in public/`)
    }
  }
  assert.deepEqual(errors, [])
})

test('public/ has no tips/ folder: it would turn /tips into a redirect to /tips/', () => {
  assert.equal(existsSync(join(here, '../public/tips')), false)
})

test('code has the colours of its language, and its text is escaped', () => {
  assert.equal(colourCode('$a = f("<b>"); // x', 'php'),
    '$a = <span class="tip-c-number">f</span>(<span class="tip-c-value">&quot;&lt;b&gt;&quot;</span>); <span class="tip-c-comment">// x</span>')
  assert.equal(colourCode('$ docker run -p 1', 'bash'), '<span class="tip-c-prompt" aria-hidden="true">$ </span>docker run <span class="tip-c-key">-p</span> 1')
  assert.equal(colourCode('GET /<a>', 'http'), 'GET /&lt;a&gt;')
})
