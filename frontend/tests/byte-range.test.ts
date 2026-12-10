// Run: npm run test:videos (node --test). Range answers for video guides (#9501).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseByteRange } from '../server/utils/byte-range.ts'

test('no header or a bad one: the whole file', () => {
  assert.equal(parseByteRange(undefined, 100), undefined)
  assert.equal(parseByteRange('items=0-1', 100), undefined)
  assert.equal(parseByteRange('bytes=-', 100), undefined)
  assert.equal(parseByteRange('bytes=50-10', 100), undefined)
})

test('Safari\'s probe and open ranges', () => {
  assert.deepEqual(parseByteRange('bytes=0-1', 100), { start: 0, end: 1 })
  assert.deepEqual(parseByteRange('bytes=0-', 100), { start: 0, end: 99 })
  assert.deepEqual(parseByteRange('bytes=90-500', 100), { start: 90, end: 99 })
})

test('a suffix range gives the last bytes', () => {
  assert.deepEqual(parseByteRange('bytes=-10', 100), { start: 90, end: 99 })
  assert.deepEqual(parseByteRange('bytes=-500', 100), { start: 0, end: 99 })
  assert.equal(parseByteRange('bytes=-0', 100), 'unsatisfiable')
})

test('a start past the end cannot be served', () => {
  assert.equal(parseByteRange('bytes=100-', 100), 'unsatisfiable')
})

test('only the first of several ranges', () => {
  assert.deepEqual(parseByteRange('bytes=0-9, 20-29', 100), { start: 0, end: 9 })
})
