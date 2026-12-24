// The flying beetles (design #12343, fly.js), copied; loaded only after the first screen, by BrandPattern.
// The beetles of a brand.js pattern can be clicked: the shell opens, the wings come out, the beetle flies off
// the picture and its braces stay empty; later one flies back in. No dependencies. Needs a browser.
//   const stop = beetles(svgElement, { away: 'left' })
// The pattern itself is not changed: a beetle is redrawn from the same numbers only while it moves.
export const FLY = {
  strong: .3,          // a paler beetle of the pattern does not react
  open: 340, wings: 260, climb: 180, // ms: shell, wings, then it lets go
  speed: .95,          // pattern widths of 1440 a second, roughly
  back: [9000, 16000], // it comes back after this long, ms
}
const BUG_START = 'M-52-52A52' // how brand.js begins a beetle
export const mixOut = t => 1 - (1 - t) ** 3
export const over = t => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2 // a little past the end and back
export const part = (t, from, long) => Math.max(0, Math.min(1, (t - from) / long))

// Under the shell. The wing and its vein are lines of the same weight as the braces.
const UNDER = { '#FF875D': '#B23713', '#F35E35': '#B23713', '#60A5FA': '#2563EB', '#93C5FD': '#2563EB', '#174BB8': '#3B82F6' }
const WING = 'M0 0C34-50 122-74 172-40C200-20 188 22 146 32C92 44 34 34 0 0Z'
const VEIN = 'M22-4C68-28 112-32 148-16M46 8C80 2 104 2 126 8'

// Legs in the order they step: three and three.
export const LEGS = [[-75, -47, -24, -25], [75, -47, 24, -25], [78, 7, 24, 0], [-78, 7, -24, 0], [-59, 67, -22, 23], [59, 67, 22, 23]]

/** The beetle with its shell `open` 0…1, wings `out` 0…1, at a moment of the beat `beat` 0…1; `step`: the phase of its walk. */
export function beetle(c, paper, { open = 0, out = 0, beat = 0, tuck = 0, step, dark = true }) {
  const wing = dark ? '#DCE7FF' : '#2563EB', side = s => {
    const lift = open * 90, w = (b, o) => `<g transform="translate(9 -30) rotate(${(56 * (1 - out) + 26 - 26 * b).toFixed(1)}) scale(${(.4 + .95 * out).toFixed(3)} ${((.4 + .95 * out) * (.66 + .34 * b)).toFixed(3)})" opacity="${o}"><path d="${WING}" fill="${wing}" fill-opacity=".2" stroke="${wing}" stroke-width="6.5" stroke-linejoin="round"/><path d="${VEIN}" fill="none" stroke="${wing}" stroke-width="5" stroke-linecap="round" stroke-opacity=".7"/></g>`
    return {
      wings: out > .02 ? `<g transform="scale(${s} 1)">${out > .9 ? w(1 - beat, .3) : ''}${w(beat, 1)}</g>` : '',
      shell: `<g transform="scale(${s} 1)"><g transform="rotate(${(-lift).toFixed(1)} 24 -34)"><path d="M${open ? 1.5 : -.5}-41H68V-11Q68 97 ${open ? 1.5 : -.5} 97Z" fill="${c}"/><path d="M21-3L0 18L21 39" fill="none" stroke="${paper}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g></g>`,
    }
  }, a = side(-1), b = side(1), k = 1 - .16 * tuck
  return `<g transform="scale(${k.toFixed(3)} ${(1 - .06 * tuck).toFixed(3)})"><g stroke="${c}" stroke-linecap="round" stroke-width="17">${step === undefined ? '<path d="M-75-47l-24-25M75-47l24-25M-78 7h-24M78 7h24M-59 67l-22 23M59 67l22 23"/>' : LEGS.map(([x, y, dx, dy], i) => `<path transform="translate(${x} ${y}) rotate(${(Math.sin(step + (i % 2 ? Math.PI : 0)) * 24 * (x < 0 ? -1 : 1)).toFixed(1)})" d="M0 0l${dx} ${dy}"/>`).join('')}</g></g>` +
    (open ? `<path d="M-50-38H50V-8Q50 84 0 84Q-50 84-50-8Z" fill="${UNDER[c] || c}"/><path d="M-30 8H30M-25 32H25M-14 55H14" stroke="${paper}" stroke-width="7" stroke-linecap="round" opacity=".55"/>` : '') +
    a.wings + b.wings + a.shell + b.shell + `<path d="M-52-52A52 52 0 0 1 52-52Z" fill="${c}"${open ? ` stroke="${paper}" stroke-width="${(20 * Math.min(1, open)).toFixed(1)}" paint-order="stroke"` : ''}/>`
}

export function beetles(svg, o = {}) {
  const NS = 'http://www.w3.org/2000/svg', box = svg.viewBox.baseVal, calm = matchMedia('(prefers-reduced-motion: reduce)')
  const slow = () => +(o.slow || 1), away = o.away ?? 'left', timers = new Set(), moving = new Map()
  const make = (tag, at) => { const el = document.createElementNS(NS, tag); for (const k in at) el.setAttribute(k, at[k]); return el }
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f() }, ms); timers.add(t) }
  const sky = make('g', { class: 'sky' }) // the flight stays in the picture, under the text and the window
  let frame = 0
  const homes = [...svg.querySelectorAll('path')].filter(p => p.getAttribute('d').startsWith(BUG_START)).map(p => {
    const el = p.parentNode, seat = el.parentNode
    let alpha = 1; for (let n = el; n && n !== svg; n = n.parentNode) alpha *= +(n.getAttribute('opacity') ?? 1)
    const m = svg.getCTM().inverse().multiply(el.getCTM()), scale = Math.hypot(m.a, m.b)
    return { el, seat, alpha, c: el.getAttribute('fill'), paper: el.lastChild.getAttribute('stroke'), x: m.e, y: m.f, a: Math.atan2(m.b, m.a), scale, braces: [...seat.parentNode.children].filter(n => n !== seat && n.getAttribute?.('fill') === 'none') }
  }).filter(h => h.alpha >= FLY.strong && h.x > 0 && h.y > 0 && h.x < box.width && h.y < box.height)
  svg.append(sky)

  function pose(h, p) {
    h.fly.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.a * 180 / Math.PI).toFixed(1)}) scale(${(h.scale * (p.z ?? 1)).toFixed(4)})`)
    h.fly.setAttribute('opacity', (p.alpha ?? 1).toFixed(2))
    h.fly.innerHTML = beetle(h.c, h.paper, { ...p, dark: parseInt(h.paper.slice(1, 3), 16) < 100 })
  }
  // The braces: a push when it leaves, a little closer while they are empty.
  const hold = (h, dx) => h.braces.forEach((b, i) => { b.style.translate = `${(i ? 1 : -1) * dx}px 0`; b.style.transition = 'translate .35s cubic-bezier(.3,1.6,.5,1)' })
  function run(h, long, draw, done) {
    h.fly ||= sky.appendChild(make('g', {})); h.el.style.visibility = 'hidden'
    moving.set(h, { t: 0, long, draw, done }); if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
  }
  let last = 0
  function tick(now) {
    const dt = Math.min(50, now - last) / slow(); last = now
    for (const [h, m] of [...moving]) { m.t += dt; m.draw(Math.min(m.t, m.long)); if (m.t >= m.long && moving.get(h) === m) { moving.delete(h); m.done?.() } }
    frame = moving.size ? requestAnimationFrame(tick) : 0
  }
  const rest = h => { h.fly?.remove(); h.fly = null; h.el.style.visibility = ''; h.open = 0 }
  // A place out of the picture, never on the side of the text; `ahead`: where the beetle looks.
  function gate(h, ahead) {
    const m = 260 * h.scale, all = { left: [-m, box.height * Math.random()], right: [box.width + m, box.height * (.1 + .8 * Math.random())], top: [h.x + (Math.random() - .3) * box.width * .4, -m], bottom: [h.x, box.height + m] }
    const list = Object.entries(all).filter(([k]) => k !== away && k !== 'bottom').map(([, p]) => p)
    const turn = p => Math.abs(Math.atan2(Math.sin(Math.atan2(p[1] - h.y, p[0] - h.x) - ahead), Math.cos(Math.atan2(p[1] - h.y, p[0] - h.x) - ahead)))
    return list.sort((p, q) => turn(p) - turn(q))[Math.random() < .7 ? 0 : list.length - 1]
  }
  const way = (p, t) => { const u = 1 - t, q = i => u ** 3 * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t ** 3 * p[3][i], d = i => u * u * (p[1][i] - p[0][i]) + 2 * u * t * (p[2][i] - p[1][i]) + t * t * (p[3][i] - p[2][i]); return { x: q(0), y: q(1), a: Math.atan2(d(1), d(0)) + Math.PI / 2 } }
  const beat = t => .5 + .5 * Math.sin(t / 1000 * Math.PI * 2 * 11)

  function leave(h) {
    if (h.gone) return
    h.gone = true; h.hit.style.cursor = ''
    o.onleave?.(h)
    const comeBack = () => later(() => arrive(h), (FLY.back[0] + Math.random() * (FLY.back[1] - FLY.back[0])) * (o.wait ?? 1) * slow())
    if (calm.matches) { h.el.style.transition = 'opacity .4s'; h.el.style.opacity = 0; return comeBack() }
    const ahead = h.a - Math.PI / 2, dir = [Math.cos(ahead), Math.sin(ahead)], [gx, gy] = gate(h, ahead), far = Math.hypot(gx - h.x, gy - h.y), D = Math.max(200 * h.scale, far * .45)
    const side = Math.random() < .5 ? -1 : 1, path = [[h.x, h.y], [h.x + dir[0] * D, h.y + dir[1] * D], [(h.x + gx) / 2 - (gy - h.y) * .28 * side, (h.y + gy) / 2 + (gx - h.x) * .28 * side], [gx, gy]]
    const off = FLY.open + FLY.wings + FLY.climb - 120, long = 900 + far / (box.width * FLY.speed) * 1000, from = h.open || 0
    run(h, off + long, t => {
      const open = Math.max(from, over(part(t, 60, FLY.open))), out = mixOut(part(t, FLY.open * .6, FLY.wings)), u = part(t, off, long), crouch = Math.sin(part(t, 0, 240) * Math.PI) * .07
      const p = u ? way(path, u ** 1.7) : { x: h.x, y: h.y, a: h.a }, up = mixOut(part(t, off - 90, 500))
      if (u) p.a = h.a + Math.atan2(Math.sin(p.a - h.a), Math.cos(p.a - h.a)) + Math.sin(t / 90) * .07
      const shiver = out > .9 && !u ? Math.sin(t / 14) * 1.2 : 0
      pose(h, { ...p, x: p.x + shiver, open, out, beat: beat(t), tuck: up, z: 1 - crouch + .32 * up, alpha: h.alpha + (1 - h.alpha) * part(t, 0, 200) })
      if (u && !h.pushed) { h.pushed = true; hold(h, 16); later(() => hold(h, -9), 260 * slow()) }
    }, () => { h.fly.remove(); h.fly = null; h.open = 0; comeBack() })
  }
  function arrive(h) {
    const seated = () => { rest(h); h.gone = h.pushed = false; h.hit.style.cursor = 'pointer' }
    if (calm.matches) { h.el.style.opacity = ''; return seated() }
    if (document.hidden) return later(() => arrive(h), 3000)
    const ahead = h.a - Math.PI / 2, dir = [Math.cos(ahead), Math.sin(ahead)], m = 260 * h.scale
    const from = away === 'right' ? [-m, h.y + (Math.random() - .2) * box.height * .4] : [box.width + m, Math.min(box.height, h.y + Math.random() * box.height * .5)], far = Math.hypot(from[0] - h.x, from[1] - h.y), D = Math.min(far * .6, 420 * h.scale + 120)
    const path = [from, [from[0] + (h.x - from[0]) * .4, from[1] - box.height * .1], [h.x - dir[0] * D, h.y - dir[1] * D], [h.x, h.y]], long = 1000 + far / (box.width * FLY.speed) * 1000
    hold(h, 12)
    run(h, long + 520, t => {
      const u = part(t, 0, long), land = part(t, long - 60, 520), p = way(path, Math.min(.9999, 1 - (1 - u) ** 1.7))
      pose(h, { ...p, a: p.a + Math.sin(t / 90) * .07 * (1 - u), open: 1 - mixOut(part(land, .35, .65)), out: 1 - mixOut(part(land, 0, .55)), beat: beat(t), tuck: 1 - land, z: 1.32 - .32 * mixOut(part(t, long - 420, 520)), alpha: 1 - (1 - h.alpha) * land })
    }, () => { hold(h, 0); seated() })
  }
  // The pointer over it: the shell stands ajar, the wings show.
  function ajar(h, to) {
    if (h.gone || calm.matches) return
    const from = h.open || 0
    run(h, 180, t => { h.open = from + (to - from) * mixOut(t / 180); pose(h, { x: h.x, y: h.y, a: h.a, open: h.open, out: h.open * .9, beat: .4, alpha: h.alpha + (1 - h.alpha) * h.open / .22 }) }, () => { if (!to) rest(h) })
  }
  for (const h of homes) {
    h.hit = make('circle', { cx: h.x, cy: h.y, r: Math.max(22, 104 * h.scale), fill: 'transparent', class: 'hit' })
    h.hit.style.cssText = 'pointer-events:all;cursor:pointer;-webkit-tap-highlight-color:transparent'
    h.hit.addEventListener('click', () => leave(h))
    h.hit.addEventListener('pointerenter', e => e.pointerType === 'mouse' && ajar(h, .22))
    h.hit.addEventListener('pointerleave', e => e.pointerType === 'mouse' && ajar(h, 0))
    svg.append(h.hit)
  }
  return Object.assign(() => { cancelAnimationFrame(frame); timers.forEach(clearTimeout); homes.forEach(h => { rest(h); h.hit.remove() }); sky.remove() }, { homes, leave, arrive, nudge: h => { ajar(h, .22); later(() => ajar(h, 0), 520) } })
}
