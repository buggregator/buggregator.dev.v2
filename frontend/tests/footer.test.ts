// Run: npm run test:footer (node --test). Footer «catch the bug» easter egg:
// what the notice says after each click on the logo.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { FEATURE_PAGES } from '../app/data/features.ts'
import { bugCatchToast, BUG_CATCH_FINAL, FOOTER_RESOURCES, footerCommunity, footerPicture } from '../app/data/footer.ts'

test('no notice before the first catch', () => {
  assert.equal(bugCatchToast(0), null)
})

test('the first catches report one event each, on the next line', () => {
  assert.deepEqual(bugCatchToast(1), { kind: 'caught', count: 1, line: 41 })
  assert.deepEqual(bugCatchToast(2), { kind: 'caught', count: 2, line: 42 })
})

test('the third catch ends the joke and stays there', () => {
  assert.equal(BUG_CATCH_FINAL, 3)
  assert.deepEqual(bugCatchToast(3), { kind: 'final', count: 3, line: 42 })
  assert.deepEqual(bugCatchToast(7), { kind: 'final', count: 3, line: 42 })
})

test('Tips and Releases sit in Resources; Sponsors is a page of this site in every language', () => {
  const labels = FOOTER_RESOURCES.map(l => l.label)
  assert.ok(labels.includes('footer.links.tips'))
  assert.ok(labels.includes('footer.links.releases'))
  const sponsors = footerCommunity('https://discord.gg/x').find(l => l.label === 'footer.links.sponsors')
  assert.deepEqual(sponsors, { label: 'footer.links.sponsors', to: '/sponsors', localized: true })
})

test('each part of the site has its picture in the footer', () => {
  assert.equal(footerPicture('/'), 'peek')
  assert.equal(footerPicture('/tips/x'), 'peek')
  assert.equal(footerPicture('/ru/sponsors'), 'crowd')
  assert.equal(footerPicture('/features/sentry/'), 'ridge')
  assert.equal(footerPicture('/features/sms'), 'echo')
  for (const { to } of Object.values(FEATURE_PAGES)) {
    assert.notEqual(footerPicture(to), 'peek', to)
    assert.ok(existsSync(new URL(`../public/brand/footer-${footerPicture(to)}.svg`, import.meta.url)))
  }
})
