// The share picture, 1200 × 630. Everything that matters stands in the middle 630 px: some apps cut a square out of it.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { colourCode } from '../../server/lib/tips.ts'
import type { Card } from './pages.ts'
import { SHARE_SCENES } from './scenes.ts'

const { S, TONES, homeShare } = createRequire(import.meta.url)('../brand/scenes.cjs')
const { at, bug, motif, logo } = createRequire(import.meta.url)('../brand/brand.cjs')
const root = join(import.meta.dirname, '../..')
const font = (family: string, weight: number, file: string) => `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(root, 'public/fonts', file)).toString('base64')})}`

export const W = 1200
export const H = 630
// The middle that a square cut keeps, less a little air.
const SAFE = 600

export const HEAD = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
${font('DM Sans', 700, 'DMSans-Bold.woff2')}${font('DM Sans', 500, 'DMSans-Medium.woff2')}${font('JetBrains Mono', 500, 'JetBrainsMono-Medium.woff2')}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden}
.card{position:relative;isolation:isolate;width:${W}px;height:${H}px;overflow:hidden;font-family:'DM Sans';text-align:center;background:var(--bg);color:var(--fg)}
.dark{--bg:#0C0E14;--fg:#fff;--soft:#C1CDE2;--ink:#93C5FD}
.blue{--bg:#174BB8;--fg:#fff;--soft:#DCE7FF;--ink:#DCE7FF}
.light{--bg:#F4F7FF;--fg:#111827;--soft:#3F506D;--ink:#174BB8}
.art{position:absolute;inset:0;width:100%;height:100%}
.text{position:absolute;left:0;right:0;top:316px;height:222px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
h1{width:${SAFE}px;font-weight:700;letter-spacing:-.045em;line-height:1.02;text-wrap:balance}
.sub{width:${SAFE}px;font-weight:500;font-size:40px;line-height:1.14;letter-spacing:-.025em;color:var(--soft);text-wrap:balance}
.foot{position:absolute;left:0;right:0;bottom:36px;height:36px;display:flex;align-items:center;justify-content:center;gap:18px;font-weight:500;font-size:28px;letter-spacing:-.02em;color:var(--ink)}
.foot svg{height:36px;width:auto;color:var(--fg)}
.foot i{width:2px;height:26px;background:currentColor;opacity:.45}
.home .text{top:176px;height:310px;gap:4px}
.home h1{width:640px}
.home .sub{color:var(--ink);font-weight:700;font-size:64px;letter-spacing:-.045em}
.home .foot{bottom:62px}.home .foot,.home .foot svg{height:44px}
.common .text{top:330px;height:240px;gap:26px}
.common .big svg{width:560px;height:auto;display:block}
.common .foot{display:none}
.tip .text{top:34px;height:166px}
.code{position:absolute;left:64px;right:64px;top:222px;height:314px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#151C2A;border:2px solid #2A3650;border-radius:12px 12px 44px 44px;text-align:left;z-index:-1}
.code pre{font:500 28px/1.5 'JetBrains Mono';color:#D5DEEE;white-space:pre}
.tip-c-comment{color:#8E9CB8}.tip-c-prompt,.tip-c-key{color:#93C5FD}.tip-c-value{color:#8FE0B2}.tip-c-number{color:#D3BCFF}
</style></head><body></body></html>`

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// A short word with a hyphen stays whole.
const title = (s: string) => esc(s).replace(/\S+-\S+/g, w => w.length > 16 ? w : `<span style="white-space:nowrap">${w}</span>`)
const svg = (body: string, defs = '') => `<svg class="art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`

// Where a drawing stands: its middle and size. The rest of them fit as they are.
const PLACE: Record<string, { x?: number, y?: number, k?: number }> = {
  requestTimeline: { y: 162, k: .66 }, sentry: { x: 575, y: 124, k: .42 }, profiler: { x: 548 }, csp: { x: 560 }, traces: { x: 620, y: 142, k: .62 }, cron: { x: 594, k: .67 }, mcp: { k: .7 }, httpDumps: { y: 156, k: .72 }, teams: { k: .8 }, xdebug: { k: .84 }, tips: { x: 618, k: .8 }, sponsors: { y: 150, k: .8 },
}

function art({ drawing, tone, file }: Card): string {
  const t = TONES[tone]
  // A tip: the code is the picture, the beetle sits on it.
  if (!drawing) return svg(at(1058, 196, .5, bug(t.hot, t.bg), 8))
  if (drawing === 'home') return svg(`<g transform="translate(600)">${homeShare(t)}</g>`)
  if (drawing === 'code') {
    const seed = [...file].reduce((n, c) => n + c.charCodeAt(0), 0) % 97 + 3
    return svg(motif({ w: W, h: H, mode: 'code', tone, x: .5, y: .215, size: .25, seed, free: 'bottom', edge: .47 }))
  }
  const own = SHARE_SCENES[drawing]
  const { x = 600, y = 154, k = .74 } = PLACE[drawing] ?? {}
  // The drawing goes out softly above the words; «in» is the mask the scenes ask for.
  const defs = `<linearGradient id="low" x1="0" x2="0" y1="0" y2="1"><stop offset=".42" stop-color="#fff"/><stop offset=".515" stop-color="#000"/></linearGradient><mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#low)"/></mask><mask id="in" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000"><rect x="-2000" y="-2000" width="4000" height="4000" fill="#fff"/></mask>`
  if (own) return svg(`<g mask="url(#fade)"><g transform="translate(600 164)">${own(t)}</g></g>`, defs)
  return svg(`<g mask="url(#fade)"><g transform="translate(${x} ${y}) scale(${k})">${S[drawing](t, { L: -W / 2 / k - 40, R: W / 2 / k + 40, ph: true })}</g></g>`, defs)
}

// Few large rows: the picture is seen a quarter of its size.
const ROWS = 6
const COLS = 46
function broken(row: string, mark: string): string[] {
  if (row.length <= COLS) return [row]
  const cut = row.lastIndexOf(' ', COLS - mark.length)
  return cut < 12 ? [row] : [row.slice(0, cut).trimEnd() + mark, ...broken(`  ${row.slice(cut + 1)}`, mark)]
}
function code({ lang, text }: NonNullable<Card['code']>): string {
  let rows = text.split('\n')
  // The head of a file says nothing about the tip.
  while (rows.length > 3 && /^(\s*|<\?php|#!.*|(use|import|from|namespace|using|package) .*)$/.test(rows[0]!)) rows = rows.slice(1)
  if (rows.length > ROWS) rows = rows.slice(0, ROWS)
  while (rows.length > 1 && !rows.at(-1)!.trim()) rows.pop()
  // One or two long commands are broken as in a terminal, not cut.
  if (rows.length < 3) rows = rows.flatMap(r => broken(r, /^(ba)?sh$/.test(lang) ? ' \\' : ''))
  const cols = rows.length < 3 ? COLS + 10 : COLS
  rows = rows.map(r => r.length > cols ? `${r.slice(0, cols - 1)}…` : r)
  return `<div class="code"><pre>${colourCode(rows.join('\n'), lang)}</pre></div>`
}

export function cardHtml(c: Card): string {
  const words = c.kind === 'common' ? `<div class="big">${logo('full')}</div>` : `<h1>${title(c.title)}</h1>`
  const where = (c.where ?? []).map(w => `<i></i><span>${esc(w)}</span>`).join('')
  return `<div class="card ${c.kind} ${c.tone}">${art(c)}<div class="text">${words}${c.promise ? `<p class="sub">${esc(c.promise)}</p>` : ''}</div>${c.code ? code(c.code) : ''}<div class="foot">${logo('full')}${where}</div></div>`
}

// Runs in the page: the largest size at which the title takes the lines it may. Returns what does not fit.
export function fit(): string[] {
  const card = document.querySelector('.card') as HTMLElement, h1 = card.querySelector('h1'), faults: string[] = []
  const text = card.querySelector('.text') as HTMLElement, sub = card.querySelector('.sub') as HTMLElement | null
  const isRoomy = () => (h1?.offsetHeight ?? 0) + (sub ? sub.offsetHeight + 12 : 0) <= text.clientHeight
  const lines = (e: Element, size: number, height: number) => Math.round(e.getBoundingClientRect().height / (size * height))
  if (h1) {
    const isTip = card.classList.contains('tip'), max = isTip ? 66 : card.classList.contains('home') ? 72 : 92
    const fits = (size: number, n: number) => { h1.style.fontSize = `${size}px`; return lines(h1, size, 1.02) <= n && h1.scrollWidth <= h1.clientWidth && isRoomy() }
    // One line while the letters stay large, else two.
    const one = isTip || h1.textContent!.includes(' ') ? 60 : 40
    let size = max, n = 1
    while (size > one && !fits(size, 1)) size -= 2
    if (!fits(size, 1)) { n = 2; size = isTip ? max : 76; while (size > 36 && !fits(size, 2)) size -= 2 }
    // Longer than two lines of the smallest letters: the end goes, whole words only.
    const words = h1.textContent!.split(' ')
    while (!fits(size, n) && words.length > 1) { words.pop(); h1.textContent = `${words.join(' ').replace(/[,.:;]$/, '')}…` }
    if (!fits(size, n)) faults.push('title')
  }
  if (sub && lines(sub, parseFloat(getComputedStyle(sub).fontSize), 1.14) > 2) faults.push('promise takes three lines')
  if (!isRoomy()) faults.push('text is higher than its place')
  const pre = card.querySelector('pre') as HTMLElement | null
  if (pre) { let s = 38; const box = pre.parentElement!; while (s > 20 && (pre.style.fontSize = `${s}px`, pre.offsetWidth > box.clientWidth - 72 || pre.offsetHeight > box.clientHeight - 36)) s-- }
  const foot = card.querySelector('.foot') as HTMLElement
  const wide = foot.lastElementChild!.getBoundingClientRect().right - foot.firstElementChild!.getBoundingClientRect().left
  if (wide > 630) faults.push('foot is wider than the square')
  return faults
}
