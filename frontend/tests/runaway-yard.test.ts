import assert from 'node:assert/strict'
import { test } from 'node:test'
// The yard of the 404 page: where the beetle may walk and fly.
import { yardMap } from '../app/shared/lib/brand/runaway-yard.js'

type Box = [left: number, top: number, right: number, bottom: number]
const BOXES: Record<string, Box> = {
  '.home-place': [575, 60, 865, 320],
  '.four span': [400, 60, 575, 320],
  '.four span:last-child': [865, 60, 1040, 320],
  '.nf h1': [530, 360, 910, 420],
  '.nf .lead': [460, 440, 980, 470],
  '.nf .go': [525, 500, 915, 550],
  '.spine': [600, 650, 1100, 900],
}
const element = ([x, y, right, bottom]: Box) => ({ getBoundingClientRect: () => ({ x, y, right, bottom, width: right - x }) })

function yard() {
  const nf = { ...element([0, 0, 1440, 840]), querySelector: (s: string) => element(BOXES[s]!), querySelectorAll: () => [] }
  const map = yardMap(nf)
  map.measure()
  return map
}

test('a place to walk to is on the ground, off the words and away from the pointer', () => {
  const map = yard()
  const pointer = { x: 200, y: 200 }
  for (let i = 0; i < 200; i++) {
    const { x, y } = map.goal(pointer)
    assert.ok(x > 0 && x < 1440 && y > 0 && y < 650, `${x} ${y}`)
    assert.ok(Object.values(BOXES).slice(1, 6).every(([l, t, r, b]) => x < l || x > r || y < t || y > b), `on the words: ${x} ${y}`)
    assert.ok(Math.hypot(x - 200, y - 200) > 325, `near the pointer: ${x} ${y}`)
  }
})

test('a wall pushes a walker away from itself, and out when it stands inside', () => {
  const map = yard()
  assert.ok(map.push({ x: 1050, y: 200 })[0]! > 0, 'to the right of the last digit')
  assert.ok(map.push({ x: 390, y: 200 })[0]! < 0, 'to the left of the first one')
  assert.ok(map.push({ x: 700, y: 548 })[1]! > 0, 'low in the buttons: down')
  assert.deepEqual(map.push({ x: 100, y: 600 }), [0, 0])
})

test('a flight goes round the buttons when it can', () => {
  const map = yard()
  const from = { x: 200, y: 525 }
  for (let i = 0; i < 50; i++) {
    const { to, bend, n } = map.flight(from, { x: 1240, y: 525 }, null)
    assert.equal(n, 0)
    for (let e = 0; e <= 1; e += 0.04) {
      const [x, y] = map.along(from, to, bend, e)
      assert.ok(x < 525 || x > 915 || y < 500 || y > 550, `over the buttons: ${x} ${y}`)
    }
  }
})
