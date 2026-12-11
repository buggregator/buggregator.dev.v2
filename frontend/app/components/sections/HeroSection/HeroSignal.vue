<script setup lang="ts">
import {
  type Look, type Box, type Field, EDGE, LABEL_W, NO_BOX, PREWARM, SIGNAL_COLORS, SignalClock,
  alive, clip, labelAlpha, layoutField, lineY, rng,
} from '~/data/signal'

// The hero background «Signal» (#9685, design #9652 concept B): a canvas of
// oscilloscope lines behind the copy. Math in ~/data/signal.ts.
// Server: an empty canvas, hidden. Client: drawn after mount and after the
// fonts load (labels are in JetBrains Mono), then faded in. 30 fps, only while
// the hero is on screen and the tab is visible (useFrameLoop). Reduced motion:
// one still frame with a few labelled peaks.
const props = defineProps<{
  /** The copy block; its children with `data-signal` are kept clear of lines and labels. */
  copy: HTMLElement | null
  look: Look
}>()

const BG = '#0c0e14'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const shown = ref(false)

let ctx: CanvasRenderingContext2D | null = null
let field: Field | null = null
let box: Box = NO_BOX
let still = false
let rand = rng(11)
let clock = new SignalClock(rand)
let lastW = 0
let lastH = 0
let disposed = false

/** Measure the hero and the copy; size the canvas. */
function measure() {
  const el = root.value
  const cv = canvas.value
  if (!el || !cv || !ctx) return
  const r = el.getBoundingClientRect()
  lastW = r.width
  lastH = r.height
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = Math.round(r.width * dpr)
  cv.height = Math.round(r.height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  rand = rng(11)
  clock = new SignalClock(rand)
  field = layoutField(r.width, r.height, rand, props.look)
  box = { ...NO_BOX }
  props.copy?.querySelectorAll<HTMLElement>('[data-signal]').forEach((n) => {
    let b = n.getBoundingClientRect()
    if (n.dataset.signal !== 'box') {
      // Text: its line boxes, not the full-width block.
      const range = document.createRange()
      range.selectNodeContents(n)
      b = range.getBoundingClientRect()
    }
    if (!b.width) return
    box.x0 = Math.min(box.x0, b.left - r.left)
    box.x1 = Math.max(box.x1, b.right - r.left)
    box.y0 = Math.min(box.y0, b.top - r.top)
    box.y1 = Math.max(box.y1, b.bottom - r.top)
  })
}

/** Run the schedule up to time t without drawing. */
function warm(t: number) {
  if (!field) return
  for (let s = 0; s <= t; s += 0.05) clock.step(field, box, s)
}

function draw(t: number) {
  if (!ctx || !field) return
  const { w, h, step, gap, lines, phone } = field
  const peaks = alive(clock.peaks, t)
  const n = Math.ceil(w / step) + 2
  const ys = new Float32Array(n)
  const kinds: (keyof typeof SIGNAL_COLORS | null)[] = new Array(n)

  ctx.fillStyle = BG
  ctx.fillRect(0, 0, w, h)

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li]!
    for (let i = 0; i < n; i++) {
      const [y, kind] = lineY(field, box, li, i * step, t, peaks)
      ys[i] = y
      kinds[i] = kind
    }
    // Hide the lines above behind this one (the pulsar look).
    ctx.beginPath()
    ctx.moveTo(0, ys[0]!)
    for (let i = 1; i < n; i++) ctx.lineTo(i * step, ys[i]!)
    ctx.lineTo(w, line.y + gap * 3)
    ctx.lineTo(0, line.y + gap * 3)
    ctx.closePath()
    ctx.fillStyle = BG
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(0, ys[0]!)
    for (let i = 1; i < n; i++) ctx.lineTo(i * step, ys[i]!)
    const a = 0.2 + 0.34 * line.d
    const far = Math.max(0, box.y0 - 30 - line.y, line.y - box.y1 - 30) / (phone ? 40 : 110)
    const grey = (v: number) => `rgba(139,145,154,${v.toFixed(3)})`
    if (far < 1) {
      // Level with the copy: fade the line out behind it.
      const dim = a * (field.floor + (1 - field.floor) * far * far)
      const g = ctx.createLinearGradient(0, 0, w, 0)
      g.addColorStop(0, grey(a))
      g.addColorStop(Math.max(0, (box.x0 - 150) / w), grey(a))
      g.addColorStop(Math.max(0, (box.x0 - 10) / w), grey(dim))
      g.addColorStop(Math.min(1, (box.x1 + 10) / w), grey(dim))
      g.addColorStop(Math.min(1, (box.x1 + 150) / w), grey(a))
      g.addColorStop(1, grey(a))
      ctx.strokeStyle = g
    }
    else {
      ctx.strokeStyle = grey(a)
    }
    ctx.lineWidth = 1
    ctx.stroke()

    // The coloured part of a peak.
    let from = -1
    for (let i = 0; i <= n; i++) {
      const k = i < n ? kinds[i] : null
      if (k && from < 0) from = i
      if (!k && from >= 0) {
        ctx.beginPath()
        ctx.moveTo(from * step, ys[from]!)
        for (let j = from + 1; j < i; j++) ctx.lineTo(j * step, ys[j]!)
        ctx.strokeStyle = SIGNAL_COLORS[kinds[from]!]
        ctx.lineWidth = 1.6
        ctx.stroke()
        from = -1
      }
    }
  }

  for (const pk of peaks) {
    if (!pk.event || !pk.label) continue
    const alpha = labelAlpha(t - pk.t0, still)
    if (alpha <= 0) continue
    const [kind, type, text] = pk.event
    const colour = SIGNAL_COLORS[kind]
    const body = clip(text)
    ctx.globalAlpha = alpha
    ctx.font = `600 10.5px ${MONO}`
    const chip = ctx.measureText(type).width + 10
    ctx.font = `400 12px ${MONO}`
    // A narrow band gets the type chip only.
    const full = pk.label.w >= LABEL_W
    const bw = full ? chip + 10 + ctx.measureText(body).width + 14 : chip + 14
    const x = pk.label.right ? w - EDGE - bw : EDGE
    const y = pk.label.y + 14
    ctx.fillStyle = 'rgba(12,14,20,.94)'
    ctx.fillRect(x, y - 13, bw, 26)
    ctx.lineWidth = 1
    ctx.strokeStyle = '#2a2f38'
    ctx.strokeRect(x + 0.5, y - 12.5, bw - 1, 25)
    ctx.strokeStyle = colour
    ctx.strokeRect(x + 7.5, y - 8.5, chip, 17)
    ctx.textBaseline = 'middle'
    ctx.fillStyle = colour
    ctx.font = `600 10.5px ${MONO}`
    ctx.fillText(type, x + 12.5, y + 0.5)
    ctx.fillStyle = '#c7cbd1'
    ctx.font = `400 12px ${MONO}`
    if (full) ctx.fillText(body, x + 7 + chip + 10, y + 0.5)
    // A thin stem from the label down to the top of the peak.
    const top = lineY(field, box, pk.line, pk.x, t, peaks)[0]
    ctx.strokeStyle = 'rgba(199,203,209,.35)'
    ctx.beginPath()
    ctx.moveTo(pk.x + 0.5, y + 13)
    ctx.lineTo(pk.x + 0.5, Math.max(y + 13, top - 6))
    ctx.stroke()
    ctx.globalAlpha = 1
  }
}

const loop = useFrameLoop(root, (t) => {
  if (!field) return
  const at = t + PREWARM
  clock.step(field, box, at)
  draw(at)
})

/** Lay out, simulate the first seconds, draw one frame. */
function restart() {
  measure()
  warm(PREWARM)
  // The loop's clock starts again with the warmed field, so its peaks live on.
  loop.reset()
  draw(PREWARM)
}

let resizeTimer: ReturnType<typeof setTimeout> | undefined
let ro: ResizeObserver | null = null

onMounted(async () => {
  ctx = canvas.value?.getContext('2d') ?? null
  if (!ctx || !root.value) return
  still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  await document.fonts?.ready
  // Left before the fonts loaded (a link away): nothing to draw into.
  if (disposed || !root.value || !canvas.value) return
  restart()
  shown.value = true
  if (!still) loop.start()
  // Re-lay out on a real size change (fonts, rotation, window), not on every scroll-bar flicker.
  ro = new ResizeObserver(([e]) => {
    const { width, height } = e!.contentRect
    if (Math.abs(width - lastW) < 1 && Math.abs(height - lastH) < 1) return
    lastW = width
    lastH = height
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(restart, 150)
  })
  ro.observe(root.value)
})

watch(() => props.look, () => { if (ctx) restart() })

onBeforeUnmount(() => {
  disposed = true
  clearTimeout(resizeTimer)
  ro?.disconnect()
})

</script>

<template>
  <div ref="root" class="signal" aria-hidden="true">
    <canvas ref="canvas" class="signal__canvas" :class="{ 'signal__canvas--on': shown }" />
    <div class="signal__floor" />
  </div>
</template>

<style scoped>
.signal {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

.signal__canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 1.2s ease;
}

.signal__canvas--on {
  opacity: 1;
}

/* The field fades to the plain section colour at the bottom of the hero. */
.signal__floor {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 120px;
  background: linear-gradient(rgba(12, 14, 20, 0), theme('colors.section-dark'));
}

@media (prefers-reduced-motion: reduce) {
  .signal__canvas {
    transition: none;
  }
}
</style>
