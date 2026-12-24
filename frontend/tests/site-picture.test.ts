// Run: npm run test:picture (node --test). The words of the
// 404 page and the alt of the home share picture; the old workshop picture stays gone (#12344).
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
  for (const f of ['app/error.vue', 'app/pages/index.vue', 'scripts/share/template.ts']) {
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
