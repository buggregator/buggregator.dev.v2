// Draws the patterns of the pages into public/brand/*.svg. A pattern is a still
// picture centred on its place, so the page needs no script to show it.
// Run after a change here or in brand.cjs, and commit the files:
//   node scripts/brand/patterns.ts
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const { motif, at, braces, bug, TONES, svg, n1 } = createRequire(import.meta.url)('./brand.cjs')
const out = join(import.meta.dirname, '../../public/brand')

// `x` counts from the middle of the page, so the orange beetle keeps its place
// next to the text on a screen of any width. `pitch`: px between the rows.
type Pattern = { w: number, h: number, x: number, y: number, pitch: number, seed: number, free: string, edge: number, tone?: string, power?: number, hot?: boolean }

const PATTERNS: Record<string, Pattern> = {
  'home-hero': { w: 2560, h: 350, x: 528, y: 104, pitch: 140, seed: 4, free: 'left', edge: 0.556, tone: 'blue' },
  'home-hero-phone': { w: 760, h: 158, x: 67, y: 66, pitch: 92, seed: 4, free: 'none', edge: 0.5, tone: 'blue' },
  'home-screens': { w: 2560, h: 1200, x: 374, y: 118, pitch: 132, seed: 4, free: 'left', edge: 0.5, tone: 'blue', power: 0.9 },
  'home-screens-phone': { w: 760, h: 900, x: 117, y: 62, pitch: 92, seed: 4, free: 'bottom', edge: 0.84, tone: 'blue' },
}

for (const [name, { w, h, x, y, pitch, ...rest }] of Object.entries(PATTERNS)) {
  const body = motif({ mode: 'code', tone: 'dark', ...rest, w, h, x: 0.5 + x / w, y: y / h, size: pitch / Math.min(w, h) })
  writeFileSync(join(out, `${name}.svg`), svg(w, h, body, `width="${w}" height="${h}"`))
}

/** One line of beetles, the orange one in the middle. */
function row(w: number, h: number, pitch: number): string {
  const t = TONES.dark
  const n = Math.ceil(w / pitch / 2) + 1
  let body = ''
  for (let i = -n; i <= n; i++) {
    const beetle = braces(106, 0.33, i ? t.brace : t.hotBrace, 26) + at(0, 0, 0.51, bug(i ? t.bug : t.hot, t.bg))
    body += `<g opacity="${i ? n1(1 - 0.62 * Math.abs(i) / n) : 1}">${at(w / 2 + i * pitch, h / 2, pitch / 262, beetle)}</g>`
  }
  return svg(w, h, body, `width="${w}" height="${h}"`)
}
writeFileSync(join(out, 'home-row.svg'), row(2560, 356, 236))
writeFileSync(join(out, 'home-row-phone.svg'), row(760, 232, 150))

// A pair of braces that holds a whole team, at the right edge; wide screens only.
const TEAM = { w: 2560, h: 480, x: 454, y: 176, pitch: 300 }
const team = motif({ mode: 'group', tone: 'dark', w: TEAM.w, h: TEAM.h, x: 0.5 + TEAM.x / TEAM.w, y: TEAM.y / TEAM.h, size: TEAM.pitch / TEAM.h })
writeFileSync(join(out, 'home-team.svg'), svg(TEAM.w, TEAM.h, team, `width="${TEAM.w}" height="${TEAM.h}"`))
