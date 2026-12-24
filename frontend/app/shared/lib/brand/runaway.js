// The 404 page: the beetle of the big «0» has left its braces and walks about (design #12343, 404.js), copied.
// It looks at the pointer, runs and flies away, sits on the aeroplane. Near it the pointer is a gun sight
// (gun-sight.js) and a click is a shot: `onHit(count)` at once, then the beetle tumbles down to its place among the
// marks on the hull and `onLand(count)`. `.runner-button` is the beetle for the keyboard: it goes where the beetle goes.
import { beetle, mixOut, over, part } from './beetles.js'
import { gunSight } from './gun-sight.js'

const TRACE = 90, FALL = 760 // ms: the trace of a shot, then the way down
const SIGHT = 320 // px: this near the beetle the pointer is a sight
const NERVE = 170 // ms: how long it lets the pointer be near

const BRACE = 'M-111-200C-67-188-54-158-54-109V-68Q-54-6 0 0Q-54 6-54 68V109C-54 158-67 188-111 200'
const n1 = v => +(+v).toFixed(2)
const at = (x, y, s, body) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${+s.toFixed(4)})">${body}</g>`
const braces = (dx, z, c, t) => [-1, 1].map(s => `<path transform="scale(${s} 1) translate(${n1(dx)} 0) scale(${+z.toFixed(4)})" d="${BRACE}" fill="none" stroke="${c}" stroke-width="${n1(t)}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')

export function runaway(nf, { onHit, onLand }) {
  const $ = s => nf.querySelector(s), yard = $('.yard'), place = $('.home-place'), button = $('.runner-button')
  const still = matchMedia('(prefers-reduced-motion: reduce)'), off = new AbortController(), on = { signal: off.signal }
  yard.innerHTML = '<svg><g class="pen"></g><g class="runner"></g></svg>'; $('.yard-top').innerHTML = '<svg><g></g></svg>'
  const [pen, runner] = yard.firstChild.children, sight = gunSight($('.yard-top g')), css = getComputedStyle(nf), role = v => css.getPropertyValue(v).trim().toUpperCase(), tone = { bg: role('--bg'), brace: role('--action'), hotBrace: role('--link'), hot: role('--accent') }, dark = parseInt(tone.bg.slice(1, 3), 16) < 100, rnd = (a, b) => a + Math.random() * (b - a), norm = a => Math.atan2(Math.sin(a), Math.cos(a))
  let W, H, edge, home, size, walls, perches, caught = 0, last = 0, tired = 0, pointer = null, shown = true, isAiming = false, alarm = 0
  const b = { x: 0, y: 0, a: 0, v: 0, step: 0, open: 0, out: 0, z: 1, mode: 'home', t: 0, wait: 3000, to: null, perch: null }
  const middle = el => { const r = nf.getBoundingClientRect(), q = el.getBoundingClientRect(); return { x: q.x - r.x + q.width / 2, y: q.y - r.y + q.height / 2, w: q.width } }
  function room() {
    const r = nf.getBoundingClientRect(), p = place.getBoundingClientRect(), box = el => { const x = el.getBoundingClientRect(); return [x.x - r.x, x.y - r.y, x.right - r.x, x.bottom - r.y] }, q = s => box($(s))
    W = r.width; H = q('.spine')[1]; home = { x: p.x - r.x + p.width / 2, y: p.y - r.y + p.height / 2 }; size = p.width / 310; edge = 82 * size + 14
    // What it walks around: the digits, the words, the buttons. In the air it passes behind them.
    walls = [q('.four span'), q('.four span:last-child'), q('.nf h1'), q('.nf .lead'), q('.nf .go'), ...[...nf.querySelectorAll('.keep-off')].map(box)]
    perches = [...nf.querySelectorAll('.perch')]
    if (b.mode === 'home') Object.assign(b, { x: home.x, y: home.y }); else if (b.perch) Object.assign(b, middle(b.perch)); else Object.assign(b, { x: Math.min(b.x, W - 60), y: Math.min(b.y, H - 60) })
    drawPen(b.mode === 'home' ? 1 : 0)
  }
  const pair = (x, y, z, dx, c, w = 26) => at(x, y, 1, braces(dx, z, c, w))
  // The big «0»: braces, a little open while nobody is in them.
  const drawPen = full => { pen.innerHTML = pair(home.x, home.y, .62 * size, (full ? 128 : 112) * size, full ? tone.hotBrace : tone.brace, 26) }
  const body = () => .62 * size * (innerWidth <= 760 ? 1.15 : 1)
  const inWall = (x, y, pad) => walls.find(w => x > w[0] - pad && x < w[2] + pad && y > w[1] - pad && y < w[3] + pad)
  function goal(far) {
    for (let i = 0; i < 60; i++) { const x = rnd(edge, W - edge), y = rnd(edge, H - edge); if (!inWall(x, y, 74 * size + 20) && (!far || !pointer || Math.hypot(x - pointer.x, y - pointer.y) > Math.min(W, H) * .5)) return { x, y } }
    return { x: W - 70, y: H - 70 }
  }
  // A place on the aeroplane: smaller there, as it is farther from us.
  const seat = () => { const perch = perches[Math.floor(Math.random() * perches.length)]; return { ...middle(perch), perch, z: .66 } }
  const mode = (m, more = {}) => { Object.assign(b, { mode: m, t: 0, ...more }); yard.classList.toggle('is-falling', m === 'shot') }
  // The way of a flight. It keeps off the buttons: nobody should press Home instead of the beetle.
  const along = (p, q, bend, e) => { const s = Math.sin(e * Math.PI) * bend; return [p.x + (q.x - p.x) * e - (q.y - p.y) * s, p.y + (q.y - p.y) * e + (q.x - p.x) * s] }
  function crosses(p, q, bend) { const w = walls[4]; let n = 0; for (let e = 0; e <= 1; e += .04) { const [x, y] = along(p, q, bend, e); if (x > w[0] - 70 && x < w[2] + 70 && y > w[1] - 70 && y < w[3] + 70) n++; if (x < 0 || y < 0 || x > W || y > H) n += .5 } return n }
  function takeOff(first = goal(true)) {
    const p = { x: b.x, y: b.y }; let best = { n: 1e9 }
    for (let i = 0; i < 30 && best.n; i++) { const to = i && !first.perch ? goal(true) : first, bend = rnd(-.45, .45), n = crosses(p, to, bend); if (n < best.n) best = { n, to, bend } }
    mode('fly', { from: p, z0: b.z, perch: null, to: best.to, bend: best.bend, long: 620 + Math.hypot(best.to.x - b.x, best.to.y - b.y) * .9 })
  }
  function think(dt) {
    b.t += dt; tired = Math.max(0, tired - dt)
    const d = away(pointer), near = 110 + 80 * size
    alarm = d < near ? alarm + dt : 0
    if (b.mode === 'home') { // first it only looks out, then it flies out of the braces
      b.open = b.t > b.wait - 700 && b.t < b.wait - 350 ? .22 : 0
      if (b.z < 1 || b.t < 400) b.z = b.born ? Math.max(.01, over(part(b.t, 0, 380))) : 1 // the next one climbs in
      b.a += norm((d < SIGHT ? Math.max(-.5, Math.min(.5, (pointer.x - b.x) / 200)) : 0) - b.a) * Math.min(1, dt / 160) // and at the pointer
      if (b.t > b.wait) { b.z = 1; drawPen(0); takeOff(seat()) }
    } else if (b.mode === 'stand') {
      const look = pointer && d < 520 ? Math.atan2(pointer.y - b.y, pointer.x - b.x) + Math.PI / 2 : b.a + Math.sin(b.t / 420) * .012 // it watches the pointer
      b.a += norm(look - b.a) * Math.min(1, dt / 160); b.v = 0
      if (alarm > NERVE) flee(d); else if (b.t > b.wait) b.perch || Math.random() < .3 ? takeOff(b.perch ? goal() : seat()) : mode('walk', { to: goal() })
    } else if (b.mode === 'walk' || b.mode === 'run') {
      const want = b.mode === 'run' ? 400 + caught * 16 : 96, dx = b.to.x - b.x, dy = b.to.y - b.y
      let ax = dx / Math.hypot(dx, dy), ay = dy / Math.hypot(dx, dy)
      for (const w of walls) { const px = Math.max(w[0], Math.min(b.x, w[2])), py = Math.max(w[1], Math.min(b.y, w[3])), q = Math.hypot(b.x - px, b.y - py), pad = 74 * size + 26; if (q < pad) { const k = (pad - q) / pad * 3.4; if (q) { ax += (b.x - px) / q * k; ay += (b.y - py) / q * k } else { const m = (w[1] + w[3]) / 2; ay += (b.y < m ? -1 : 1) * 3 } } }
      if (b.mode === 'run' && d < 260) { ax += (b.x - pointer.x) / d * 1.5; ay += (b.y - pointer.y) / d * 1.5 }
      const turn = norm(Math.atan2(ay, ax) + Math.PI / 2 - b.a); b.a += Math.max(-1, Math.min(1, turn)) * dt / (b.mode === 'run' ? 90 : 260); b.v += (want - b.v) * Math.min(1, dt / 160)
      b.x = Math.max(edge, Math.min(W - edge, b.x + Math.sin(b.a) * b.v * dt / 1000)); b.y = Math.max(edge, Math.min(H - edge, b.y - Math.cos(b.a) * b.v * dt / 1000)); b.step += b.v * dt / 1000 / (15 * size + 4)
      if (alarm > NERVE) flee(d); else if (Math.hypot(dx, dy) < 34 || b.t > 7000) mode('stand', { wait: rnd(900, 2600) })
    } else if (b.mode === 'fly') {
      const lift = 260, u = part(b.t, lift, b.long), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, [x, y] = along(b.from, b.to, b.bend, e)
      if (u && u < 1) { const a = Math.atan2(y - b.y, x - b.x) + Math.PI / 2; if (Math.hypot(x - b.x, y - b.y) > .3) b.a += norm(a - b.a) * Math.min(1, dt / 90) }
      b.x = x; b.y = y; const down = part(b.t, lift + b.long - 120, 300)
      b.open = Math.min(1, over(part(b.t, 0, 220))) * (1 - mixOut(part(down, .4, .6))); b.out = mixOut(part(b.t, 110, 190)) * (1 - mixOut(part(down, 0, .6))); b.z = b.z0 + ((b.to.z ?? 1) - b.z0) * e + .3 * Math.sin(Math.min(1, u * 1.02) * Math.PI)
      if (down === 1) { b.open = b.out = 0; b.z = b.to.z ?? 1; b.v = 0; tired = 2400; mode('stand', { perch: b.to.perch, wait: b.to.perch ? rnd(3200, 6000) : 500 }) }
    } else if (b.mode === 'shot') { // a jolt, a hop, then it tumbles down to its place on the hull
      const u = part(b.t, TRACE, FALL), end = slot(), jolt = Math.sin(part(b.t, TRACE, 160) * Math.PI) * .25
      b.x = b.from.x + (end.x - b.from.x) * u; b.y = b.from.y + (end.y - b.from.y) * u * u - Math.sin(u * Math.PI) * 70
      b.a = b.turn * (1 - u) + b.spin * u; b.z = b.z0 + (end.w / (282 * size) - b.z0) * u * u + jolt
      b.open = Math.max(b.open0 * (1 - u), Math.sin(u * Math.PI) * .5); b.out = b.out0 * (1 - part(b.t, TRACE, 160)); b.v = 1; b.step += dt / 28
      if (u === 1) { land(); drawPen(1); mode('home', { x: home.x, y: home.y, a: 0, v: 0, wait: 1900, open: 0, out: 0, z: .01, born: true }) }
    }
  }
  // Where the next mark goes; with the line full, its first place.
  const slot = () => middle(['.mark--next', '.marks__line--now .mark'].map($).find(el => el?.offsetWidth))
  function flee(d) { if (b.perch || (d < 74 + 60 * size && !tired)) return takeOff(); if (b.mode !== 'run') mode('run', { to: goal(true) }); else if (b.t > 1600) mode('run', { to: goal(true) }) }
  const show = () => { button.style.translate = `${b.x.toFixed(1)}px ${b.y.toFixed(1)}px`; runner.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(b.a * 57.2958).toFixed(1)}) scale(${(body() * b.z).toFixed(3)})`); runner.innerHTML = beetle(tone.hot, tone.bg, { open: b.open, out: b.out, beat: .5 + .5 * Math.sin(b.t / 1000 * Math.PI * 22), tuck: b.out, step: b.v ? b.step : undefined, dark }) }
  const away = p => p ? Math.hypot(p.x - b.x, p.y - b.y) : 1e9, reach = type => type === 'touch' ? 62 : 44 + 40 * size, land = () => onLand(caught)
  const isMeeting = (p, type) => b.mode !== 'shot' && away(p) < reach(type)
  /** The pointer, or the focus, on the beetle: a sight instead of the arrow. */
  function aim() {
    const p = document.activeElement === button && button.matches(':focus-visible') ? b : pointer
    isAiming = p === b || (!!p && !p.isOverLink && (b.mode === 'shot' ? isAiming : away(p) < SIGHT + (isAiming ? 60 : 0)))
    nf.classList.toggle('is-aiming', isAiming && p !== b)
    if (isAiming) sight.show(p, p === b ? b.mode !== 'shot' : isMeeting(p)); else if (pointer) sight.hide()
  }
  /** A shot at the beetle that meets it: counted now, the picture follows. */
  function hit(p = b) {
    if (b.mode === 'shot') return
    caught++; onHit(caught)
    if (still.matches) return land()
    sight.shot(middle($('.gun')), p, true, TRACE)
    if (b.mode === 'home') drawPen(0)
    mode('shot', { from: { x: b.x, y: b.y }, z0: b.z, perch: null, turn: norm(b.a), spin: (Math.random() < .5 ? -4 : 4) * Math.PI, open0: b.open, out0: b.out })
  }
  function miss(p) {
    if (still.matches) return
    sight.shot(middle($('.gun')), p, false, TRACE)
    if (b.mode === 'home') b.t = Math.max(b.t, b.wait - 350); else if (['walk', 'stand', 'run'].includes(b.mode)) takeOff()
  }
  let frame = 0 // one loop, however often it is woken
  const next = () => { frame ||= requestAnimationFrame(tick) }
  function tick(now) {
    frame = 0
    if (!shown || document.hidden || still.matches) { last = 0; return }
    if (last) think(Math.min(48, now - last)); last = now; show(); aim(); next()
  }
  const wake = () => { if (!still.matches) next() }, spot = e => { const r = nf.getBoundingClientRect(); return { x: e.clientX - r.x, y: e.clientY - r.y } }
  const follow = e => { if (e.pointerType !== 'touch') { pointer = { ...spot(e), isOverLink: !!e.target.closest('a, button') }; aim() } }
  nf.addEventListener('pointermove', follow, on); nf.addEventListener('pointerleave', () => { pointer = null; sight.hide(); aim() }, on)
  let tapped = false // this touch has hit already
  nf.addEventListener('pointerdown', e => { // a near miss counts too, more generous for a finger
    if (e.button || e.target.closest('a, button')) return
    const p = spot(e), isTouch = e.pointerType === 'touch', isHit = isMeeting(p, e.pointerType)
    follow(e); tapped = isTouch && isHit
    if (isTouch && isHit) sight.flash(p, true)
    if (isHit) hit(p); else if (!isTouch && isAiming) miss(p)
  }, on)
  nf.addEventListener('click', e => { // a finger that misses: only a tap, not the start of a scroll
    if (e.pointerType !== 'touch' || tapped || e.target.closest('a, button')) return
    const p = spot(e); sight.flash(p, false); miss(p)
  }, on)
  button.addEventListener('click', () => hit(), on); button.addEventListener('focus', aim, on); button.addEventListener('blur', () => { sight.hide(); aim() }, on)
  const watch = new IntersectionObserver(e => { shown = e.at(-1).isIntersecting; wake() }), again = () => { if (!off.signal.aborted) { room(); show(); aim() } }
  watch.observe(nf); document.addEventListener('visibilitychange', wake, on); addEventListener('resize', again, on); document.fonts.ready.then(again)
  room(); show(); wake()
  return { hit, stop() { shown = false; off.abort(); sight.stop(); $('.yard-top').innerHTML = ''; watch.disconnect(); cancelAnimationFrame(frame); yard.innerHTML = '' } }
}
