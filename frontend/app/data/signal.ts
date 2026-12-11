// The home hero background, concept B «Signal» (#9652, built in #9685):
// dozens of thin horizontal lines, like an oscilloscope or the pulsar cover.
// They breathe at the edges and go quiet behind the copy. Now and then an
// event lifts a peak on one line in its type's colour, with a label above it
// (EXCEPTION, MAIL, HTTP…). Pure math here; drawing is HeroSignal.vue.

/** [colour key, type label, sample text] */
export type SignalEvent = readonly [kind: SignalKind, label: string, text: string]
export type SignalKind = 'sentry' | 'dump' | 'mail' | 'log' | 'trace' | 'http' | 'ray' | 'sms'

// Texts fit the label whole (≤ 22 characters): a cut label looks sloppy.
export const SIGNAL_EVENTS: readonly SignalEvent[] = [
  ['sentry', 'EXCEPTION', 'DivisionByZeroError'],
  ['dump', 'DUMP', '$order = Order #731'],
  ['mail', 'MAIL', 'Welcome aboard, Anna'],
  ['log', 'LOG', 'payment.failed'],
  ['trace', 'TRACE', 'GET /api/orders 412 ms'],
  ['sentry', 'ERROR', 'TypeError in cart.js'],
  ['http', 'HTTP', 'POST /webhooks/stripe'],
  ['sentry', 'EXCEPTION', 'ZeroDivisionError'],
  ['ray', 'RAY', 'User #42 loaded, 3 ms'],
  ['sentry', 'PANIC', 'index out of range [3]'],
  ['sms', 'SMS', 'Your login code: 4821'],
  ['dump', 'DUMP', 'array:3 ["id" => 731]'],
]

export const SIGNAL_COLORS: Record<SignalKind, string> = {
  sentry: '#fb7185',
  dump: '#f87171',
  mail: '#fbbf24',
  log: '#c3c8cf',
  trace: '#c4b5fd',
  http: '#4ade80',
  ray: '#22d3ee',
  sms: '#f0abfc',
}

/** How long a peak lives, seconds. */
export const PEAK_LIFE = 5
/** Label box width, px. */
export const LABEL_W = 250
/** A compact label: the type chip only, for side bands too narrow for LABEL_W. */
export const CHIP_W = 96
/** Labels keep this far from the hero's sides, px. */
export const EDGE = 24
/** Simulated seconds before the first drawn frame, so the field starts full. */
export const PREWARM = 6

/** Seeded random numbers in [0, 1): the same field on every load. */
export function rng(seed: number): () => number {
  let s = seed >>> 0
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

export interface Line {
  y: number
  /** 0 at the top line, 1 at the bottom one: lower lines are brighter and move more. */
  d: number
  ph: number
  ph2: number
}

/**
 * How the field treats the copy. `quiet`: lines fade out behind it (the
 * first build; the owner found the black patch empty). `panel` (the owner's
 * pick, #9685): the copy sits on a glass panel, lines run on under it, a
 * little closer and still moving, and show through it blurred.
 */
export type Look = 'quiet' | 'panel'

export const LOOKS: Record<Look, { gap: number, phoneGap: number, calm: number, floor: number }> = {
  quiet: { gap: 15, phoneGap: 13, calm: 0, floor: 0.05 },
  panel: { gap: 14, phoneGap: 12, calm: 0.2, floor: 0.75 },
}

export interface Field {
  /** Least movement and brightness of a line behind the copy. */
  calm: number
  floor: number
  w: number
  h: number
  phone: boolean
  /** Distance between two lines. */
  gap: number
  /** Distance between two samples along a line. */
  step: number
  lines: Line[]
}

export function layoutField(w: number, h: number, rand: () => number, look: Look = 'quiet'): Field {
  const phone = w < 640
  const { calm, floor } = LOOKS[look]
  const gap = phone ? LOOKS[look].phoneGap : LOOKS[look].gap
  const top = phone ? 70 : 84
  const count = Math.max(2, Math.ceil((h - top + 30) / gap))
  const lines: Line[] = []
  for (let n = 0; n < count; n++) {
    const d = n / (count - 1)
    lines.push({ y: top + (h + 20 - top) * Math.pow(d, 1.25), d, ph: rand() * 100, ph2: rand() * 100 })
  }
  return { calm, floor, w, h, phone, gap, step: phone ? 5 : 6, lines }
}

/** The copy's bounding box inside the hero. */
export interface Box { x0: number, x1: number, y0: number, y1: number }

export const NO_BOX: Box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }

/** 0 on the copy, rising to 1 at 160 px aside or 90 px above/below it. */
export function openness(box: Box, x: number, y: number): number {
  const cx = (box.x0 + box.x1) / 2
  const cy = (box.y0 + box.y1) / 2
  const dx = Math.max(0, Math.abs(x - cx) - (box.x1 - box.x0) / 2) / 160
  const dy = Math.max(0, Math.abs(y - cy) - (box.y1 - box.y0) / 2) / 90
  return Math.min(1, Math.hypot(dx, dy))
}

export interface Peak {
  line: number
  x: number
  t0: number
  amp: number
  /** A labelled event, or null for a small unlabelled ripple. */
  event: SignalEvent | null
  /** Label box: left, top, width, height, right side of the hero. */
  label: { x: number, y: number, w: number, h: number, right: boolean } | null
}

/** Height of a line at x and time t, and which event colours it there. */
export function lineY(field: Field, box: Box, li: number, x: number, t: number, peaks: readonly Peak[]): [number, SignalKind | null] {
  const line = field.lines[li]!
  const open = Math.max(field.calm, openness(box, x, line.y))
  const p = (Math.sin(x * 0.011 + line.ph + t * 0.45) + Math.sin(x * 0.029 + line.ph2 - t * 0.33) * 0.6 + 1.6) / 3.2
  let y = line.y - open * (1.5 + 10 * p * p) * (0.55 + 0.9 * line.d)
  let kind: SignalKind | null = null
  let top = 0
  for (const pk of peaks) {
    if (pk.line !== li) continue
    const age = t - pk.t0
    const u = (x - pk.x) / 38
    const env = Math.min(1, age / 0.45) * Math.exp(-Math.max(0, age - 0.6) * 0.42)
    const shape = Math.exp(-u * u) * (1 + 0.25 * Math.sin(age * 9 - Math.abs(u) * 2) * Math.exp(-age))
    const lift = pk.amp * env * shape
    y -= lift
    if (pk.event && lift > 3 && lift > top) {
      top = lift
      kind = pk.event[0]
    }
  }
  return [y, kind]
}

/** Peaks alive at time t. */
export function alive(peaks: readonly Peak[], t: number): Peak[] {
  return peaks.filter(p => t >= p.t0 && t - p.t0 < PEAK_LIFE)
}

function boxesMeet(a: { x: number, y: number, w: number }, b: { x: number, y: number, w: number }): boolean {
  return Math.abs(a.x - b.x) < Math.max(a.w, b.w) + 10 && Math.abs(a.y - b.y) < 44
}

/**
 * Try to place a labelled event at time t: on a line away from the copy,
 * its label in a side band, clear of the copy and of other live labels.
 * A band too narrow for the full label gets the type chip only (CHIP_W);
 * narrower still, or on phones: null.
 */
export function placeEvent(field: Field, box: Box, peaks: readonly Peak[], event: SignalEvent, n: number, t: number, rand: () => number): Peak | null {
  if (field.phone) return null
  const { w, lines } = field
  for (let i = 0; i < 80; i++) {
    const li = 3 + Math.floor(rand() * (lines.length - 5))
    const x = (n % 2 ? w / 2 : 0) + 40 + rand() * (w / 2 - 80)
    const y = lines[li]!.y
    if (openness(box, x, y) < 0.6) continue
    const right = x > w / 2
    const band = right ? w - EDGE - (box.x1 + 16) : box.x0 - 16 - EDGE
    const lw = band > LABEL_W ? LABEL_W : band > CHIP_W ? CHIP_W : 0
    if (!lw) return null
    const lx = right ? w - EDGE - lw : EDGE
    if (x < lx + 24 || x > lx + lw - 24) continue
    const label = { x: lx, y: y - 110, w: lw, h: 28, right }
    if (label.y < 70) continue
    if (peaks.some(p => p.label && t - p.t0 < PEAK_LIFE && boxesMeet(p.label, label))) continue
    const clear = label.x + lw < box.x0 - 16 || label.x > box.x1 + 16 || label.y + label.h < box.y0 - 16 || label.y > box.y1 + 16
    if (!clear) continue
    return { line: li, x, t0: t, event, label, amp: 58 + rand() * 26 }
  }
  return null
}

/** A small unlabelled ripple somewhere away from the copy. */
export function placeRipple(field: Field, box: Box, t: number, rand: () => number): Peak | null {
  const { w, lines } = field
  for (let i = 0; i < 30; i++) {
    const li = 2 + Math.floor(rand() * (lines.length - 3))
    const x = rand() * w
    if (openness(box, x, lines[li]!.y) < 0.5) continue
    return { line: li, x, t0: t, event: null, label: null, amp: (12 + rand() * 22) * (0.5 + lines[li]!.d) }
  }
  return null
}

/** The label's text, cut to fit the box. */
export function clip(text: string, max = 22): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

/** Label opacity: fades in after 0.2 s, out over the last 0.8 s. */
export function labelAlpha(age: number, still: boolean): number {
  if (still) return 1
  return Math.max(0, Math.min(1, (age - 0.2) * 3) * Math.min(1, (PEAK_LIFE - age) * 1.2))
}

/** Event schedule: a labelled event every 1.1–1.8 s, a ripple every 0.35–0.75 s. */
export class SignalClock {
  peaks: Peak[] = []
  private nextEvent = 0.3
  private nextRipple = 0
  private n = 0
  private rand: () => number

  constructor(rand: () => number) {
    this.rand = rand
  }

  step(field: Field, box: Box, t: number): void {
    if (t >= this.nextEvent) {
      const event = SIGNAL_EVENTS[this.n++ % SIGNAL_EVENTS.length]!
      const pk = placeEvent(field, box, this.peaks, event, this.n, t, this.rand)
      if (pk) this.peaks.push(pk)
      this.nextEvent = t + 1.1 + this.rand() * 0.7
    }
    if (t >= this.nextRipple) {
      const pk = placeRipple(field, box, t, this.rand)
      if (pk) this.peaks.push(pk)
      this.nextRipple = t + 0.35 + this.rand() * 0.4
    }
    // Phones too: dead ripples go, the list stays short.
    this.peaks = this.peaks.filter(p => t - p.t0 < PEAK_LIFE)
  }

  reset(): void {
    this.peaks = []
  }
}
