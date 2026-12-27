// Run: npm run test:motion (node --test). Decoration comes to rest by itself
// (#13536): an endless one kept a whole core busy while nobody did anything.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const files = (dir: string, end: RegExp) => readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' }).filter(f => end.test(f)).map(f => join(dir, f))
const read = (f: string) => readFileSync(join(root, f), 'utf8')

// The longest a picture may move: one turn of the clock hand of cron.
const LONGEST_S = 24

test('every moving picture of the brand comes to rest', () => {
  let moving = 0
  for (const f of files('public/brand', /\.svg$/)) {
    for (const [, rule] of read(f).matchAll(/animation:([\w-]+ [^;}!]+)/g)) {
      moving++
      const [, seconds, times] = /\b([\d.]+)s (?:.* )?(\d+|infinite)$/.exec(rule!) ?? []
      assert.ok(times && times !== 'infinite', `${f}: ${rule} never ends`)
      assert.ok(+seconds! * +times! <= LONGEST_S, `${f}: ${rule} is longer than ${LONGEST_S} s`)
    }
  }
  assert.ok(moving > 20, `only ${moving} movements found: is the pattern of this test out of date?`)
})

test('an endless animation is only a state that ends, or the game of 404', () => {
  const ALLOWED = [
    'app/assets/css/brand-404.css', // the game itself
    'app/assets/css/brand-components.css', // .spin, a wait
    'app/components/features/testing/TestSteps.vue', // a step that runs
    'app/components/features/dumps/ShopPhone.vue', // the shop waits for an answer
    'app/components/features/http-proxy/ShopPage.vue', // the same
    'app/components/features/http-proxy/PaymentWire.vue', // a call held at the gate
  ]
  const endless = files('app', /\.(vue|css)$/).filter(f => /animation[^;}]*\binfinite\b/.test(read(f)))
  assert.deepEqual(endless.filter(f => !ALLOWED.includes(f)), [])
})

// The composable takes Vue's names from Nuxt's auto-imports: here they are stubs.
test('useOnScreen: on until the browser says otherwise, follows the last word, lets go at the end', async () => {
  let mount = () => {}
  let unmount = () => {}
  let tell: (entries: { isIntersecting: boolean }[]) => void = () => {}
  let watched: unknown
  let isDropped = false
  Object.assign(globalThis, {
    ref: <T>(value: T) => ({ value }),
    onMounted: (f: () => void) => { mount = f },
    onBeforeUnmount: (f: () => void) => { unmount = f },
    IntersectionObserver: class {
      constructor(f: typeof tell) { tell = f }
      observe(el: unknown) { watched = el }
      disconnect() { isDropped = true }
    },
  })
  const { useOnScreen } = await import('../app/composables/useOnScreen.ts')
  const el = { value: 'the box' }
  const isOnScreen = useOnScreen(el as never)
  assert.equal(isOnScreen.value, true)
  mount()
  assert.equal(watched, 'the box')
  tell([{ isIntersecting: false }])
  assert.equal(isOnScreen.value, false)
  tell([{ isIntersecting: false }, { isIntersecting: true }])
  assert.equal(isOnScreen.value, true)
  tell([{ isIntersecting: true }, { isIntersecting: false }])
  assert.equal(isOnScreen.value, false)
  unmount()
  assert.equal(isDropped, true)
})
