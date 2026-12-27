// Run: npm run test:motion (node --test). Decoration stands still (#13536):
// moving, it kept a whole core busy while nobody did anything.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const files = (dir: string, end: RegExp) => readdirSync(join(root, dir), { recursive: true, encoding: 'utf8' }).filter(f => end.test(f)).map(f => join(dir, f))
const read = (f: string) => readFileSync(join(root, f), 'utf8')

test('the pictures of the brand stand still', () => {
  const pictures = files('public/brand', /\.svg$/)
  assert.ok(pictures.length > 50)
  assert.deepEqual(pictures.filter(f => /animation|@keyframes|<animate|<set/.test(read(f))), [])
})

// The owner's words: decoration does not move by itself, from the first moment.
test('the drawings of the page stand still too', () => {
  const DRAWINGS = ['brand/BrandPattern', 'brand/BrandBug', 'layout/AppFooter/FooterSea', 'features/broadcast/PassOn', 'features/csp-reports/CspLanes', 'features/opentelemetry/CollectorDrawing', 'features/opentelemetry/OtelWire', 'features/email/WatchFrame', 'features/email/WatchLetter', 'features/email/InviteCalendar', 'features/email/InviteDetail']
  assert.deepEqual(DRAWINGS.filter(f => /animation|@keyframes|useFrameLoop|requestAnimationFrame/.test(read(`app/components/${f}.vue`))), [])
})

test('an endless animation is only a state that ends, or the game of 404', () => {
  const ALLOWED = [
    'app/assets/css/brand-404.css', // the game itself
    'app/assets/css/brand-components.css', // .spin, a wait
    'app/components/features/testing/TestSteps.vue', // a step that runs
    'app/components/features/dumps/ShopPhone.vue', // the shop waits for an answer
    'app/components/features/http-proxy/ShopPage.vue', // the same
    'app/components/features/http-proxy/PaymentWire.vue', // a call held at the gate
    'app/components/features/FeatureHeroVideo.vue', // the YouTube player loads, ten seconds at most
  ]
  const endless = files('app', /\.(vue|css)$/).filter(f => /animation[^;}]*\binfinite\b/.test(read(f)))
  assert.deepEqual(endless.filter(f => !ALLOWED.includes(f)), [])
})
