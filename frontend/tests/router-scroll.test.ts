// Run: npm run test:scroll (node --test). Where a page stands after a change of
// address (#12419): a new page at its top at once, Back at the old place.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import routerOptions from '../app/router.options.ts'

type Page = { path: string, hash: string, matched: unknown[] }
const page = (path: string, hash = ''): Page => ({ path, hash, matched: [{}] })
const start: Page = { path: '/', hash: '', matched: [] }

// Nuxt says when the data of a page is there; here at once.
Object.assign(globalThis, {
  useNuxtApp: () => ({ hooks: { hookOnce: (_: string, done: () => void) => done() } }),
  requestAnimationFrame: (done: () => void) => done(),
  document: { querySelector: (s: string) => { if (s === '#1') throw new Error('no selector'); return s === '#here' ? 'el' : null } },
  getComputedStyle: () => ({ scrollMarginTop: '80px' }),
})
const go = (to: Page, from: Page, saved: object | null = null) => routerOptions.scrollBehavior!(to as never, from as never, saved as never)

const TOP = { left: 0, top: 0, behavior: 'instant' }

test('a new page: its top, its anchor, or the old place on Back; never a glide', async () => {
  assert.deepEqual(await go(page('/b'), page('/a')), TOP)
  assert.deepEqual(await go(page('/b', '#here'), page('/a')), { el: 'el', top: 80, behavior: 'instant' })
  assert.deepEqual(await go(page('/b', '#gone'), page('/a')), TOP)
  assert.deepEqual(await go(page('/b', '#1'), page('/a')), TOP)
  assert.deepEqual(await go(page('/a'), page('/b'), { left: 0, top: 700 }), { left: 0, top: 700, behavior: 'instant' })
  assert.deepEqual(await go(page('/'), start), TOP)
})

test('inside a page: anchors glide by the CSS of `html`, a filter in the address moves nothing', async () => {
  assert.deepEqual(await go(page('/a/', '#here'), page('/a')), { el: 'el', top: 80 })
  // A click on an in-page link comes with a saved place too: the anchor wins (#12428).
  assert.deepEqual(await go(page('/a', '#here'), page('/a', '#here'), { left: 0, top: 700 }), { el: 'el', top: 80 })
  assert.deepEqual(await go(page('/a', '#here'), page('/a'), { left: 0, top: 700 }), { el: 'el', top: 80 })
  assert.deepEqual(await go(page('/a'), page('/a', '#here'), { left: 0, top: 700 }), { left: 0, top: 700, behavior: 'instant' })
  assert.equal(await go(page('/a'), page('/a')), false)
  assert.deepEqual(await go(page('/a'), page('/a', '#here')), { left: 0, top: 0 })
  assert.match(readFileSync(new URL('../app/assets/css/design-tokens.css', import.meta.url), 'utf8'), /no-preference\) \{\s+html \{ scroll-behavior: smooth; \}/)
})
