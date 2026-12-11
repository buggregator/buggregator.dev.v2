// Run: npm run test:signal (node --test). The hero «Signal» field (#9685):
// where the lines lie, where events and labels may go, how peaks live.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  type Box, CHIP_W, EDGE, LABEL_W, NO_BOX, PEAK_LIFE, SIGNAL_COLORS, SIGNAL_EVENTS, SignalClock,
  alive, clip, labelAlpha, layoutField, lineY, openness, placeEvent, placeRipple, rng,
} from '../app/data/signal.ts'

// The copy block of a 1440×900 hero: centred, 760 px wide, 150…760 px down.
const COPY: Box = { x0: 340, x1: 1100, y0: 150, y1: 760 }

test('rng is seeded: the same field on every load', () => {
  const a = rng(11)
  const b = rng(11)
  for (let i = 0; i < 5; i++) assert.equal(a(), b())
  const r = rng(3)
  for (let i = 0; i < 100; i++) {
    const v = r()
    assert.ok(v >= 0 && v < 1)
  }
})

test('lines run from under the header to past the bottom, top to bottom', () => {
  const desk = layoutField(1440, 900, rng(1))
  assert.equal(desk.phone, false)
  assert.equal(desk.lines[0]!.y, 84)
  assert.ok(desk.lines.at(-1)!.y >= 900)
  for (let i = 1; i < desk.lines.length; i++) assert.ok(desk.lines[i]!.y > desk.lines[i - 1]!.y)
  const phone = layoutField(390, 844, rng(1))
  assert.equal(phone.phone, true)
  assert.equal(phone.lines[0]!.y, 70)
  assert.equal(phone.gap, 13)
})

test('openness is 0 on the copy and 1 well away from it', () => {
  assert.equal(openness(COPY, 720, 400), 0)
  assert.equal(openness(COPY, 1100 + 160, 400), 1)
  assert.equal(openness(COPY, 20, 400), 1)
  assert.ok(openness(COPY, 1100 + 80, 400) > 0.4 && openness(COPY, 1100 + 80, 400) < 0.6)
})

test('lines lie flat behind the copy and breathe at the edges', () => {
  const f = layoutField(1440, 900, rng(1))
  const li = f.lines.findIndex(l => l.y > 400)
  const y0 = f.lines[li]!.y
  const behind = [0, 1, 2, 3].map(t => lineY(f, COPY, li, 720, t, [])[0])
  behind.forEach(y => assert.equal(y, y0))
  const edge = [0, 1, 2, 3].map(t => lineY(f, COPY, li, 30, t, [])[0])
  assert.ok(edge.every(y => y < y0), 'at the edge the line rises above its rest height')
  assert.ok(new Set(edge.map(y => y.toFixed(3))).size > 1, 'and moves over time')
})

test('a peak lifts its line in its colour, then dies after PEAK_LIFE', () => {
  const f = layoutField(1440, 900, rng(1))
  const li = 10
  const pk = { line: li, x: 100, t0: 0, amp: 70, event: SIGNAL_EVENTS[0]!, label: null }
  const [flat] = lineY(f, COPY, li, 100, 1, [])
  const [up, kind] = lineY(f, COPY, li, 100, 1, [pk])
  assert.ok(flat - up > 40)
  assert.equal(kind, 'sentry')
  // Far from the peak's x the line is untouched.
  assert.deepEqual(lineY(f, COPY, li, 600, 1, [pk]), lineY(f, COPY, li, 600, 1, []))
  assert.equal(alive([pk], PEAK_LIFE - 0.01).length, 1)
  assert.equal(alive([pk], PEAK_LIFE).length, 0)
  assert.equal(alive([pk], -0.1).length, 0)
})

test('labelled events stay clear of the copy, the header and each other', () => {
  const f = layoutField(1440, 900, rng(2))
  const rand = rng(5)
  const placed = []
  for (let n = 0; n < 200; n++) {
    const pk = placeEvent(f, COPY, placed, SIGNAL_EVENTS[n % SIGNAL_EVENTS.length]!, n, 0, rand)
    if (!pk) continue
    const l = pk.label!
    assert.ok(l.y >= 70, 'below the header')
    assert.ok(l.x >= EDGE && l.x + l.w <= 1440 - EDGE, 'off the sides')
    assert.ok(l.x + LABEL_W < COPY.x0 - 16 || l.x > COPY.x1 + 16 || l.y + l.h < COPY.y0 - 16 || l.y > COPY.y1 + 16, 'off the copy')
    assert.ok(openness(COPY, pk.x, f.lines[pk.line]!.y) >= 0.6, 'peak away from the copy')
    assert.ok(pk.x >= l.x + 24 && pk.x <= l.x + LABEL_W - 24, 'peak under its label')
    for (const o of placed) {
      assert.ok(Math.abs(o.label!.x - l.x) >= LABEL_W + 10 || Math.abs(o.label!.y - l.y) >= 44, 'labels do not overlap')
    }
    placed.push(pk)
  }
  assert.ok(placed.length >= 2, 'both sides get labels')
  assert.ok(placed.some(p => p.label!.right) && placed.some(p => !p.label!.right))
})

test('phones get no labelled events, only ripples', () => {
  const f = layoutField(390, 844, rng(2))
  const box: Box = { x0: 16, x1: 374, y0: 168, y1: 780 }
  assert.equal(placeEvent(f, box, [], SIGNAL_EVENTS[0]!, 1, 0, rng(3)), null)
  const r = placeRipple(f, box, 0, rng(3))
  assert.ok(r && r.event === null)
})

test('the clock keeps only live peaks, on phones too', () => {
  for (const [w, h] of [[1440, 900], [390, 844]] as const) {
    const f = layoutField(w, h, rng(1))
    const box = w < 640 ? { x0: 16, x1: 374, y0: 168, y1: 780 } : COPY
    const c = new SignalClock(rng(9))
    for (let t = 0; t < 120; t += 1 / 30) c.step(f, box, t)
    assert.ok(c.peaks.length > 0)
    assert.ok(c.peaks.length < 30, `${w}px: ${c.peaks.length} peaks kept`)
    assert.ok(c.peaks.every(p => 120 - p.t0 < PEAK_LIFE))
  }
  const c = new SignalClock(rng(9))
  c.step(layoutField(1440, 900, rng(1)), NO_BOX, 1)
  c.reset()
  assert.equal(c.peaks.length, 0)
})

test('labels: cut to fit, fade in and out, solid when still', () => {
  assert.equal(clip('short'), 'short')
  const long = clip('DivisionByZeroError: Division by zero')
  assert.equal(long.length, 22)
  assert.ok(long.endsWith('…'))
  assert.equal(labelAlpha(0.1, false), 0)
  assert.equal(labelAlpha(2, false), 1)
  assert.ok(labelAlpha(PEAK_LIFE - 0.2, false) < 0.3)
  assert.equal(labelAlpha(0, true), 1)
})

test('every event has a colour and a text that fits its label whole', () => {
  for (const [kind, , text] of SIGNAL_EVENTS) {
    assert.match(SIGNAL_COLORS[kind], /^#[0-9a-f]{6}$/)
    assert.equal(clip(text), text, text)
  }
})

test('panel keeps the lines alive under the copy (#9685 rework)', () => {
  const quiet = layoutField(1440, 900, rng(1))
  const panel = layoutField(1440, 900, rng(1), 'panel')
  assert.ok(panel.gap < quiet.gap, 'lines run closer')
  assert.ok(panel.lines.length > quiet.lines.length)
  assert.ok(panel.floor > quiet.floor)
  // Behind the copy a quiet line is flat; a panel one still moves a little.
  const li = panel.lines.findIndex(l => l.y > 400)
  const ys = [0, 1, 2, 3].map(t => lineY(panel, COPY, li, 720, t, [])[0])
  assert.ok(new Set(ys.map(y => y.toFixed(3))).size > 1)
  assert.ok(ys.every(y => panel.lines[li]!.y - y < 6), 'but stays low behind the text')
  assert.equal(layoutField(390, 844, rng(1), 'panel').gap, 12)
})

test('narrow side bands get the type chip only; no band, no label', () => {
  // 1280 px with the glass panel (864 px): 192 px bands, too narrow for LABEL_W.
  const f = layoutField(1280, 860, rng(2), 'panel')
  const box: Box = { x0: 208, x1: 1072, y0: 118, y1: 820 }
  const rand = rng(5)
  const got = []
  for (let n = 0; n < 40; n++) {
    const pk = placeEvent(f, box, got, SIGNAL_EVENTS[n % SIGNAL_EVENTS.length]!, n, 0, rand)
    if (pk) got.push(pk)
  }
  assert.ok(got.length >= 2)
  for (const pk of got) {
    assert.equal(pk.label!.w, CHIP_W)
    assert.ok(pk.label!.x + CHIP_W < box.x0 - 16 || pk.label!.x > box.x1 + 16)
  }
  // 1024 px: the panel leaves no band at all.
  const g = layoutField(1024, 800, rng(2), 'panel')
  assert.equal(placeEvent(g, { x0: 80, x1: 944, y0: 118, y1: 760 }, [], SIGNAL_EVENTS[0]!, 1, 0, rng(3)), null)
})
