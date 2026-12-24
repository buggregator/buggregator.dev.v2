// The periscope: a small game for the 404 page. No library, nothing is fetched, nothing runs on import.
// mount(root, { texts, theme: 'dark' | 'light', sound: false, pageKeys: false, onOver, onPlay }) -> { stop, setTheme, setSound, play }
// texts: one language of periscope.texts.json. pageKeys: arrows and Space also work while nothing on the page has the focus.
// onOver({ title, result }): the round is over and the page shows it; onPlay(): a new round, however it was started.
export function mount(root, { texts, theme = 'dark', sound: loud = false, pageKeys = false, onOver, onPlay }) {
const say = (key, v = {}) => texts[key].replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m)
const off = new AbortController(), on = (el, type, f) => el.addEventListener(type, f, { signal: off.signal })
root.classList.add('game-periscope')
root.innerHTML = `<div class="machine">
<div class="scope" tabindex="0" role="application"><svg class="grip l" viewBox="-111 -200 111 400" aria-hidden="true"><path/></svg><svg class="grip r" viewBox="0 -200 111 400" aria-hidden="true"><path/></svg><canvas aria-hidden="true"></canvas></div>
<div class="desk"><div class="lamps" role="img"></div><div class="score"></div></div>
<p class="hint"><span class="mouse"></span><span class="touch"></span> <span class="hot"></span></p><div class="live" aria-live="polite"></div></div>`
const $ = c => root.querySelector('.' + c)
const scope = $('scope'), cv = root.querySelector('canvas'), g = cv.getContext('2d')
scope.setAttribute('aria-label', say('scope')); $('mouse').textContent = say('hintMouse'); $('touch').textContent = say('hintTouch'); $('hot').textContent = say('hintHot')
const look = getComputedStyle(root), SANS = look.fontFamily, MONO = look.getPropertyValue('--mono').trim() || 'ui-monospace,monospace'
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0]

// ---- numbers of the game. Angles in degrees; heights and sizes in shares of the eyepiece
const TORPEDOES = 10, RELOAD = .75, VIEW = 20, TURN = 27, EDGE = 56
const HORIZON = .43, BOTTOM = 1.0, SPEED = .5
// Places on the water, far to near: height, size of a bug, points. Every place is just behind a row of waves
const SPOTS = [
  { y: .460, size: .082, pts: 60 }, { y: .487, size: .100, pts: 40 }, { y: .527, size: .128, pts: 30 },
  { y: .572, size: .155, pts: 20 }, { y: .640, size: .200, pts: 10 }, { y: .715, size: .245, pts: 10 },
]
// Three lines of bugs: speed in degrees a second and the side they swim to
const LINES = [{ v: [3.0, 4.2], dir: 1 }, { v: [4.4, 6.0], dir: -1 }, { v: [6.5, 9.0], dir: 1 }]
// The round, torpedo by torpedo: the place of each line, how many bugs in it, size, speed, and which tricks are on
const ROUND = [
  { spot: [1, 3, 5], many: [3, 2, 2], size: 1, speed: 1 },
  { spot: [1, 3, 5], many: [3, 2, 2], size: 1, speed: 1 },
  { spot: [1, 3, 5], many: [3, 2, 2], size: 1, speed: 1 },
  { spot: [1, 3, 4], many: [3, 2, 2], size: .96, speed: 1.03, tell: 'tellAway' },
  { spot: [1, 2, 4], many: [3, 2, 2], size: .92, speed: 1.06 },
  { spot: [1, 2, 3], many: [3, 2, 2], size: .88, speed: 1.1, dash: true, tell: 'tellSprint' },
  { spot: [0, 2, 3], many: [3, 2, 2], size: .84, speed: 1.13, dash: true },
  { spot: [0, 1, 2], many: [3, 3, 1], size: .8, speed: 1.16, dash: true, dive: true, tell: 'tellDive' },
  { spot: [0, 1, 2], many: [3, 3, 1], size: .77, speed: 1.2, dash: true, dive: true },
  { spot: [0, 1, 2], many: [3, 3, 1], size: .74, speed: 1.24, dash: true, dive: true },
]
const HOP = .7, DASH = 3.4, DIVE = 4.8
const NAMES = texts.bugs.split('|')
// the way of a torpedo: far away it looks slower
const wayY = t => HORIZON + (BOTTOM - HORIZON) / (1 + SPEED * t) ** 3
const timeTo = y => (((BOTTOM - HORIZON) / (y - HORIZON)) ** (1 / 3) - 1) / SPEED
SPOTS.forEach(l => l.t = timeTo(l.y))

const SKINS = {
  dark: { sky: ['#0C0E14', '#0F1D40', '#2153BE'], star: '#DCE7FF', disc: '#DCE7FF', land: '#0D1F4B', sea: ['#143A8C', '#0A1226'], crest: ['#60A5FA', '#2563EB'], bug: ['#93C5FD', '#7DB6FC', '#60A5FA'], hot: '#FF875D', cross: '#0C0E14', edge: ['#1B47A0', '#13347D', '#0F265A'], sight: '#FFFFFF', shade: '12,14,20', word: '#FFFFFF' },
  light: { sky: ['#C9DCFF', '#DCE7FF', '#FFFFFF'], star: null, disc: '#FFFFFF', land: '#93B9F5', sea: ['#A9C9FB', '#5B94EE'], crest: ['#FFFFFF', '#DCE7FF'], bug: ['#2563EB', '#1D55CF', '#174BB8'], hot: '#F35E35', cross: '#FFFFFF', edge: ['#E6EEFF', '#A9C9FB', '#8DB6F7'], sight: '#0C1A3A', shade: '16,40,92', word: '#0C1A3A' },
}
let skin = SKINS.dark
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t))})` }

// ---- state
let D = 600, now = 0, yaw = 0, aim = 0, spin = 0, still = 0
let bugs = [], shots = [], drops = [], words = [], lamps = [], points = 0, over = false, ended = false, overAt = 0, started = false, ready = 0, want = 0, flash = 0, hotAt = 5, stage = 0
let timer = 0
let best = +store.get('bug404.best2') || 0
const keys = new Set()

const soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x) }
// Tricks keep a steady rhythm, so a watchful player can read them
const pace = (b, at) => { // a sprinter: slow, then fast
  if (b.trick !== 'dash' || !b.from || at < b.from) return 1
  const p = (at - b.from) % DASH
  return .7 + 1.0 * soft(p / .4) * soft((1.5 - p) / .4)
}
const under = (b, at) => { // a diver: 0 on the water, 1 below it
  if (b.trick !== 'dive' || !b.from || at < b.from) return 0
  const p = (at - b.from) % DIVE
  return soft(p / .4) * soft((1.6 - p) / .4)
}
const wide = b => b.size * .42 * VIEW * 2 + .25
const fast = (b, at) => b.v * b.rush * pace(b, at)
const bugSize = b => SPOTS[b.spot].size * ROUND[stage].size * b.k

function spawn(line, a, hot) {
  const L = LINES[line], b = { line, hot: !!hot, dir: L.dir, v: rand(...L.v) * (hot ? 1.4 : 1), k: hot ? .95 : rand(.88, 1.12), spot: ROUND[stage].spot[line], a: a ?? -L.dir * (EDGE + rand(0, 8)), ph: rand(0, 6), name: hot ? say('hot') : pick(NAMES), trick: hot ? 'dash' : pick(['dash', 'dive', 'dive', '']), from: 0, hop: 0, sunk: 0, rush: ROUND[stage].speed }
  b.size = bugSize(b); bugs.push(b); return b
}
function fill() {
  LINES.forEach((L, i) => {
    while (bugs.filter(b => b.line === i && !b.sunk && !b.hot).length < ROUND[stage].many[i]) {
      const last = bugs.filter(b => b.line === i && b.dir * b.a < -EDGE + 12)
      spawn(i, last.length ? -L.dir * (EDGE + 16 * last.length + rand(0, 8)) : undefined)
    }
  })
  if (now > hotAt && !bugs.some(b => b.hot)) { spawn(pick([0, 1]), undefined, true); hotAt = now + rand(12, 18) }
}
function first() { // some bugs are on the water when a round opens
  bugs = []; spawn(0, -14); spawn(0, 9); spawn(0, -38); spawn(1, 13); spawn(1, 40); spawn(2, -9); spawn(2, -46)
}
// The bugs a new torpedo can reach keep their distance, speed and tricks until it passes: a good shot is never spoiled
const ahead = (b, t) => { let a = 0; for (let i = 0; i < 40; i++) a += fast(b, now + (i + .5) / 40 * t) * t / 40; return a }
const prey = a => new Set(bugs.filter(b => !b.sunk && Math.abs(b.a + b.dir * ahead(b, SPOTS[b.spot].t) - a) < wide(b) + 4))
const chased = b => shots.some(s => !s.done && s.prey.has(b) && !s.past.has(b))
function swim(b, dt) {
  const R = ROUND[stage]
  b.a += b.dir * fast(b, now) * dt
  const free = !chased(b)
  if (free) {
    if (!b.from && R[b.trick]) b.from = now + rand(.2, 3)
    if (!b.hop && b.spot !== R.spot[b.line]) b.hop = now
    b.rush = R.speed; b.size += (bugSize(b) - b.size) * Math.min(1, dt * 5)
  }
  if (b.hop) { // goes under a wave and comes up behind it
    if (now - b.hop > HOP / 2 && !b.moved) { b.moved = true; b.spot += Math.sign(R.spot[b.line] - b.spot) }
    if (now - b.hop > HOP) { b.hop = 0; b.moved = false }
  }
}
function restart() {
  clearTimeout(timer)
  lamps = Array(TORPEDOES).fill(''); points = 0; over = ended = false; started = false; shots = []; words = []; drops = []; ready = want = stage = 0; hotAt = now + 5; first()
  scope.classList.remove('over'); show(); onPlay?.()
}
const hits = () => lamps.filter(l => l === 'hit').length
function show() {
  $('lamps').innerHTML = lamps.map(l => `<span class="lamp ${l}"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m2 2 6 6m0-6-6 6"/></svg></span>`).join('')
  $('lamps').setAttribute('aria-label', say('left', { n: lamps.filter(l => !l).length }))
  $('score').textContent = say(best ? 'scoreBest' : 'score', { points, best })
}
const tell = t => { $('live').textContent = t }

function fire() {
  if (over) { if (ended && now - overAt > 2) restart(); return }
  const i = lamps.indexOf('')
  if (i < 0) return
  if (now < ready) { want = now + .4; return } // pressed a moment too early: goes as soon as it is loaded
  want = 0
  started = true; ready = now + RELOAD; lamps[i] = 'run'; shots.push({ a: yaw, t: 0, i, past: new Set(), prey: prey(yaw) }); sound('fire'); show()
  stage = Math.min(i + 1, ROUND.length - 1)
  if (i + 1 < TORPEDOES && ROUND[stage].tell) { words.push({ fixed: true, y: .215, text: say(ROUND[stage].tell), at: now, long: 2.6 }); tell(say(ROUND[stage].tell)) }
}
function land(s, b) {
  s.done = true
  const L = SPOTS[b ? b.spot : Math.min(...ROUND[stage].spot)]
  if (b) {
    const p = b.hot ? 100 : L.pts
    points += p; lamps[s.i] = 'hit'; b.sunk = now; flash = calm.matches ? 0 : 1
    words.push({ a: b.a, y: L.y - b.size * .5 - .1, text: b.name, more: `+${p}`, at: now, hot: b.hot })
    splash(b.a, L.y, b.size, 16); sound('hit'); tell(say('hit', { bug: b.name, points: p }))
  } else {
    lamps[s.i] = 'miss'
    const near = s.dived ? say('missDived') : s.near && Math.abs(s.near.d) < 9 ? (s.near.d > 0 ? say('missAhead') : say('missFar')) : say('miss')
    words.push({ a: s.a, y: HORIZON - .115, text: near, at: now }); splash(s.a, L.y, .07, 6); sound('miss'); tell(near)
  }
  show()
  if (!lamps.some(l => !l || l === 'run')) finish()
}
function finish() {
  over = true; overAt = now
  const n = hits(), record = points > best
  if (record) { best = points; store.set('bug404.best2', best) }
  timer = setTimeout(() => {
    if (!over) return
    const title = n === 0 ? say('endNone') : n === TORPEDOES ? say('endAll') : say('endSome', { n, all: TORPEDOES })
    const result = say(record ? 'endRecord' : 'endBest', { points, best })
    ended = true; overAt = now; scope.classList.add('over'); show(); sound('end')
    tell(title + ' ' + result); onOver?.({ title, result })
  }, 1300)
}
function splash(a, y, size, n) {
  if (calm.matches) n = 4
  for (let i = 0; i < n; i++) drops.push({ x: 0, y: 0, a, by: y, vx: rand(-.5, .5) * size * 2, vy: -rand(.9, 2.3) * size * 1.9, r: rand(.02, .055) * size, t: 0, g: size * 4.6 })
}

// ---- one step
function step(dt) {
  now += dt
  if (want && now >= ready) { if (now < want + .4) fire(); want = 0 }
  const k = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0)
  if (k) aim = clamp(aim + k * 24 * dt, -TURN, TURN)
  const was = yaw
  yaw += (aim - yaw) * (1 - Math.exp(-dt * 9)); spin += ((yaw - was) / dt - spin) * Math.min(1, dt * 8)
  if (!calm.matches) still += dt
  if (!calm.matches || started) { // less motion asked for: nothing moves until the game starts, then only bugs and torpedoes
    for (const b of bugs) if (!b.sunk) swim(b, dt)
    bugs = bugs.filter(b => b.sunk ? now - b.sunk < 1.5 : b.dir * b.a < EDGE + 4)
    fill()
  }
  for (const s of shots) {
    if (s.done) { s.fade = (s.fade || 0) + dt; continue }
    s.t += dt
    const met = bugs.filter(b => !b.sunk && !s.past.has(b) && s.t >= SPOTS[b.spot].t).map(b => ({ b, d: (b.a - s.a) * b.dir })).sort((x, y) => Math.abs(x.d) - Math.abs(y.d))
    for (const m of met) {
      s.past.add(m.b)
      if (Math.abs(m.d) <= wide(m.b)) { if (under(m.b, now) < .5) { land(s, m.b); break } s.dived = true } else if (!s.near || Math.abs(m.d) < Math.abs(s.near.d)) s.near = m
    }
    if (!s.done && s.t > SPOTS[Math.min(...bugs.map(b => b.spot), 1)].t + .22) land(s)
  }
  shots = shots.filter(s => !(s.fade > .6))
  for (const d of drops) { d.t += dt; d.x += d.vx * dt; d.vy += d.g * dt; d.y += d.vy * dt }
  drops = drops.filter(d => d.y < .01)
  words = words.filter(w => now - w.at < (w.long || 1.7))
  flash = Math.max(0, flash - dt * 2.6)
}

// ---- drawing. X turns an angle into pixels
const X = a => D / 2 + (a - yaw) / VIEW * D / 2
const TOP = new Path2D('M-52-52A52 52 0 0 1 52-52Z'), SHELL = new Path2D('M-68-41H68V-11Q68 97 0 97Q-68 97-68-11Z'), CROSS = new Path2D('M-21-3l42 42M21-3l-42 42')
function bug(x, y, h, color, turn, swim, edge) { // our shell, legs row
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(h / 200, h / 200)
  g.lineCap = 'round'; g.lineJoin = 'round'
  if (edge) { g.strokeStyle = edge; g.lineWidth = 22; g.stroke(TOP); g.stroke(SHELL) }
  g.fillStyle = g.strokeStyle = color; g.lineWidth = 17
  g.fill(TOP); g.fill(SHELL); g.beginPath()
  for (const s of [-1, 1]) {
    const q = Math.sin(swim + (s > 0 ? 1.6 : 0)) * 13
    g.moveTo(s * 75, -47); g.lineTo(s * 99, -72 + q * .3)
    g.moveTo(s * 78, 7); g.lineTo(s * 102, 7 - q)
    g.moveTo(s * 59, 67); g.lineTo(s * 81, 90)
  }
  g.stroke(); g.strokeStyle = skin.cross; g.lineWidth = 13; g.stroke(CROSS); g.restore()
}
// The sea: rows of braces lying on their side, the tip is the crest of a wave
const ROWS = []
{ const n = 11; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = HORIZON + .012 + .56 * t ** 1.75; ROWS.push({ y, t, w: 5.2 + 17 * t, h: .008 + .058 * t, v: (i % 2 ? 1 : -1) * (.35 + 1.2 * t), ph: i * 2.7 }) } }
function wave(r) {
  const w = r.w / VIEW * D / 2, h = r.h * D, lift = calm.matches ? 0 : Math.sin(still * .9 + r.ph) * h * .16
  const shift = (r.ph * 7 + r.v * still) * D / 2 / VIEW - yaw * D / 2 / VIEW + D / 2
  let x = shift % w - w; const y = r.y * D + lift, x0 = x
  const p = new Path2D(); p.moveTo(x, y)
  for (; x < D + w; x += w) {
    const u = v => x + w / 2 + v / 400 * w, z = v => y - (v + 111) / 111 * h // the brace of the logo, turned by a quarter
    p.bezierCurveTo(u(-188), z(-67), u(-158), z(-54), u(-109), z(-54)); p.lineTo(u(-68), z(-54)); p.quadraticCurveTo(u(-6), z(-54), u(0), z(0))
    p.quadraticCurveTo(u(6), z(-54), u(68), z(-54)); p.lineTo(u(109), z(-54)); p.bezierCurveTo(u(158), z(-54), u(188), z(-67), u(200), z(-111))
  }
  const body = new Path2D(p); body.lineTo(x, D); body.lineTo(x0, D); body.closePath()
  g.fillStyle = r.fill; g.fill(body)
  g.strokeStyle = r.line; g.globalAlpha = .35 + .5 * r.t; g.lineWidth = Math.max(1, (.0022 + .0052 * r.t) * D); g.lineJoin = 'round'; g.stroke(p); g.globalAlpha = 1
}
const STARS = Array.from({ length: 46 }, (_, i) => [(i * 37.7) % 110 - 55, .05 + (i * .6180339) % 1 * .3, .6 + (i * .37) % 1])
// Far shore: the bars of a trace
const LAND = [[-44, 9, .012], [-42, 5, .03], [-40.5, 2, .047], [-19, 13, .010], [-16, 6, .024], [-14.5, 2.5, .038], [24, 15, .011], [27, 9, .026], [31, 3, .043], [32, 1, .062]]
function paint() {
  const S = skin, px = D
  g.clearRect(0, 0, px, px)
  g.fillStyle = S.skyG; g.fillRect(0, 0, px, px * (HORIZON + .05))
  if (S.star) { g.fillStyle = S.star; for (const [a, y, r] of STARS) { const x = X(a); if (x > 0 && x < px) { g.globalAlpha = .25 + r * .35; g.beginPath(); g.arc(x, y * px, r * px * .0024, 0, 7); g.fill() } } g.globalAlpha = 1 }
  g.fillStyle = S.disc; g.beginPath(); g.arc(X(7), (HORIZON - .1) * px, .056 * px, 0, 7); g.fill()
  g.fillStyle = S.land; for (const [a, w, h] of LAND) { g.beginPath(); g.roundRect(X(a), (HORIZON - h) * px, w / VIEW * px / 2, (h + .03) * px, .006 * px); g.fill() }
  const queue = bugs.slice().sort((a, b) => SPOTS[a.spot].y - SPOTS[b.spot].y); let q = 0
  for (const r of ROWS) {
    while (q < queue.length && SPOTS[queue[q].spot].y <= r.y) swimmer(queue[q++])
    wave(r)
  }
  while (q < queue.length) swimmer(queue[q++])
  for (const b of bugs) bubbles(b)
  for (const s of shots) trail(s)
  g.fillStyle = S.crest[0]; for (const d of drops) { g.beginPath(); g.arc(X(d.a) + d.x * px, (d.by + d.y) * px, Math.max(1, d.r * px), 0, 7); g.fill() }
  if (flash) { g.fillStyle = `rgba(255,135,93,${flash * .3})`; g.fillRect(0, 0, px, px) }
  g.fillStyle = S.shadeG; g.fillRect(0, 0, px, px)
  sight(); labels()
}
const shade = b => Math.min(2, b.spot / 2 | 0) // far bugs are paler
function swimmer(b) {
  const h = b.size * D, x = X(b.a); if (x < -h || x > D + h) return
  const n = shade(b), color = b.hot ? skin.hot : skin.bug[n], y = SPOTS[b.spot].y * D
  if (b.sunk) { const t = (now - b.sunk) / 1.5; bug(x, y - h * .16 - Math.sin(Math.min(1, t * 1.9) * Math.PI) * h * .55 + Math.max(0, t - .5) * h * 2.4, h, color, b.dir * Math.min(1, t * 1.7) * Math.PI, 0, skin.edge[n]); return }
  const bob = calm.matches ? 0 : Math.sin(still * 2.1 + b.ph), low = Math.max(under(b, now), b.hop ? Math.sin(Math.min(1, (now - b.hop) / HOP) * Math.PI) : 0), rush = pace(b, now)
  g.strokeStyle = skin.crest[0]; g.lineCap = 'round'; g.lineWidth = h * .035 // the wake, long when the bug sprints
  for (let i = 1; i < (rush > 1.2 ? 6 : 4); i++) { g.globalAlpha = Math.max(.12, .75 - i * (rush > 1.2 ? .12 : .19)) * (1 - low); g.beginPath(); const wx = x - b.dir * h * (.42 + i * .27); g.moveTo(wx, y + h * .05); g.lineTo(wx - b.dir * h * .13, y + h * .05); g.stroke() }
  g.globalAlpha = 1 - soft((low - .7) / .3)
  bug(x, y - h * .16 + bob * h * .03 + low * h * .95, h, color, b.dir * (.09 + (rush - 1) * .22 + low * .3) + bob * .05, still * 7 * rush + b.ph, skin.edge[n]); g.globalAlpha = 1
}
function bubbles(b) { // where a diver is
  const u = b.sunk ? 0 : under(b, now); if (u < .3) return
  const h = b.size * D, x = X(b.a), y = SPOTS[b.spot].y * D
  g.strokeStyle = skin.crest[0]; g.lineWidth = Math.max(1.2, h * .045)
  for (let i = 0; i < 3; i++) { const t = calm.matches ? .4 : (now * 1.3 + i / 3) % 1; g.globalAlpha = u * (1 - t); g.beginPath(); g.arc(x + (i - 1) * h * .24, y - h * (.05 + t * .38), h * (.06 + .035 * i), 0, 7); g.stroke() }
  g.globalAlpha = 1
}
function trail(s) { // the way of a torpedo lights up lamp by lamp, as in the machine
  const x = X(s.a), out = s.fade ? 1 - s.fade / .6 : 1
  for (let y = .97; y > wayY(s.t); y -= .008 + .042 * (y - HORIZON) / (BOTTOM - HORIZON)) {
    const t = timeTo(y), near = (y - HORIZON) / (BOTTOM - HORIZON), old = clamp(1 - (s.t - t) / 1.5, .16, 1)
    g.globalAlpha = old * out; g.fillStyle = skin.sight; g.beginPath(); g.ellipse(x, y * D, (.0028 + .011 * near) * D, (.002 + .0075 * near) * D, 0, 0, 7); g.fill()
  }
  if (!s.done) { const y = wayY(s.t), n = (y - HORIZON) / (BOTTOM - HORIZON), r = (.007 + .02 * n) * D; g.globalAlpha = 1; g.fillStyle = skin.sight; g.beginPath(); g.ellipse(x, y * D, r, r * .72, 0, 0, 7); g.fill() }
  g.globalAlpha = 1
}
function sight() {
  const c = D / 2, y = HORIZON * D, u = D / 2 / VIEW
  g.strokeStyle = g.fillStyle = skin.sight; g.lineCap = 'butt'; g.lineWidth = Math.max(1, D * .0025); g.globalAlpha = .85
  g.beginPath(); g.moveTo(c, y - .13 * D); g.lineTo(c, y - .03 * D); g.moveTo(c, y + .03 * D); g.lineTo(c, .93 * D)
  g.moveTo(c - 16 * u, y); g.lineTo(c - .03 * D, y); g.moveTo(c + .03 * D, y); g.lineTo(c + 16 * u, y)
  for (let i = 2; i <= 16; i += 2) for (const s of [-1, 1]) { const l = i % 4 ? .010 : .020; g.moveTo(c + s * i * u, y - l * D); g.lineTo(c + s * i * u, y + l * D) }
  g.stroke()
  // bearing: the middle of the sea is 404
  g.font = `500 ${Math.max(10, D * .022)}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'
  const ty = .1 * D
  for (let a = -45; a <= 45; a += 1) {
    const x = X(a), e = Math.abs(x - c) / (D * .33); if (e > 1) continue
    g.globalAlpha = (1 - e * e) * .9
    if (a % 5 === 0) { g.fillRect(x - .5, ty - .012 * D, Math.max(1, D * .0025), .02 * D); if (a % 10 === 0) g.fillText(404 + a, x, ty + .032 * D) } else if (D > 340) g.fillRect(x - .5, ty - .012 * D, 1, .009 * D)
  }
  g.globalAlpha = 1; g.beginPath(); g.moveTo(c, ty - .02 * D); g.lineTo(c - .011 * D, ty - .038 * D); g.lineTo(c + .011 * D, ty - .038 * D); g.fill()
}
function labels() {
  g.textAlign = 'center'; g.textBaseline = 'middle'
  for (const w of words) {
    const t = (now - w.at) / (w.long || 1.7), x = w.fixed ? D / 2 : clamp(X(w.a), D * .3, D * .7), y = (w.y - (calm.matches || w.fixed ? 0 : t * .035)) * D; let f = Math.max(15, D * .033)
    g.globalAlpha = Math.min(1, (1 - t) * 4)
    g.font = `600 ${f}px ${SANS}`
    const fit = D * .74 / g.measureText(w.text + (w.more ? ' ' + w.more : '')).width; if (fit < 1) { f *= fit; g.font = `600 ${f}px ${SANS}` }
    const tw = g.measureText(w.text).width, mw = w.more ? g.measureText(' ' + w.more).width : 0, all = tw + mw
    g.fillStyle = `rgba(${skin.shade},.82)`; g.beginPath(); g.roundRect(x - all / 2 - f * .6, y - f * .85, all + f * 1.2, f * 1.7, f * .4); g.fill()
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(w.text, x - all / 2, y + f * .06); if (w.more) { g.fillStyle = w.hot ? '#FF875D' : '#93C5FD'; g.fillText(' ' + w.more, x - all / 2 + tw, y + f * .06) }
  }
  g.globalAlpha = 1
}
function dress() {
  skin = SKINS[theme] || SKINS.dark
  const s = g.createLinearGradient(0, 0, 0, HORIZON * D); skin.sky.forEach((c, i) => s.addColorStop([0, .45, 1][i], c)); skin.skyG = s
  const v = g.createRadialGradient(D / 2, D / 2, D * .33, D / 2, D / 2, D * .5); [[0, 0], [.55, .28], [.85, .78], [1, .96]].forEach(([p, a]) => v.addColorStop(p, `rgba(${skin.shade},${a})`)); skin.shadeG = v
  ROWS.forEach(r => { r.fill = mix(...skin.sea, r.t); r.line = mix(...skin.crest, r.t) })
}
function size() {
  const w = scope.clientWidth, dpr = Math.min(2, devicePixelRatio || 1); if (!w) return
  D = w; cv.width = cv.height = Math.round(w * dpr); g.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0); dress(); paint()
}

// ---- clock: nothing runs in a hidden tab or when the eyepiece is off the screen
let raf = 0, last = 0, seen = true
const grips = [...scope.querySelectorAll('.grip')]
function frame(t) {
  raf = requestAnimationFrame(frame)
  const dt = Math.min(.05, (t - last) / 1000); last = t; if (dt <= 0) return
  step(dt); paint()
  const tilt = calm.matches ? 0 : clamp(spin * .09, -5, 5); grips.forEach(e => e.style.transform = `translateY(-50%) rotate(${tilt.toFixed(2)}deg)`)
}
function run() { const go = !document.hidden && seen; if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame) } else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; keys.clear() } }
on(document, 'visibilitychange', run)
const eyes = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; run() }), tape = new ResizeObserver(size); eyes.observe(scope); tape.observe(scope)

// ---- hands
let drag = null
on(cv, 'pointermove', e => {
  if (e.pointerType === 'mouse') { const r = cv.getBoundingClientRect(); aim = clamp((e.clientX - r.left - r.width / 2) / (r.width * .42), -1, 1) * TURN; return }
  if (!drag || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x; if (Math.abs(dx) > 7) drag.moved = true
  if (drag.moved) aim = clamp(drag.aim - dx / (D / 2) * VIEW, -TURN, TURN)
})
on(cv, 'pointerdown', e => {
  if (e.button) return
  if (e.pointerType === 'mouse') { fire(); return }
  drag = { id: e.pointerId, x: e.clientX, aim, moved: false }; try { cv.setPointerCapture(e.pointerId) } catch {}
})
on(cv, 'pointerup', e => { if (drag && drag.id === e.pointerId) { if (!drag.moved) fire(); drag = null } })
on(cv, 'pointercancel', () => { drag = null })
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }
const mine = e => seen && (root.contains(e.target) || pageKeys && e.target === document.body) // off the screen the keys are the page's
on(document, 'keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !mine(e)) return
  if (KEY[e.code]) { keys.add(KEY[e.code]); e.preventDefault(); return }
  if (e.code !== 'Space' || e.target.closest('a,button')) return
  e.preventDefault(); if (!e.repeat) fire()
})
on(document, 'keyup', e => { if (KEY[e.code]) keys.delete(KEY[e.code]) })
on(window, 'blur', () => keys.clear()); on(root, 'focusout', () => keys.clear())
const play = () => { restart(); started = true; scope.focus({ preventScroll: true }) }

// ---- sound: made here, off until asked for
let au = null
function sound(kind) {
  if (!loud) return
  try { au = au || new (window.AudioContext || window.webkitAudioContext)(); au.resume() } catch { return }
  const t = au.currentTime, out = au.createGain(); out.connect(au.destination)
  const tone = (type, f0, f1, len, vol, at = 0) => { const o = au.createOscillator(), v = au.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + len); v.gain.setValueAtTime(vol, t + at); v.gain.exponentialRampToValueAtTime(.001, t + at + len); o.connect(v).connect(out); o.start(t + at); o.stop(t + at + len) }
  const noise = (len, vol, f0, f1) => { const b = au.createBuffer(1, au.sampleRate * len, au.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = au.createBufferSource(), f = au.createBiquadFilter(), v = au.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(out); s.start(t) }
  if (kind === 'fire') { noise(.7, .22, 1800, 200); tone('sine', 190, 70, .5, .2) }
  if (kind === 'hit') { noise(.9, .5, 2400, 60); tone('sine', 120, 36, .8, .5) }
  if (kind === 'miss') { noise(.35, .12, 700, 150); tone('sine', 260, 120, .25, .1) }
  if (kind === 'end') { tone('sine', 880, 870, .9, .14); tone('sine', 660, 655, 1.2, .14, .22) }
  if (kind === 'on') tone('sine', 920, 910, .9, .16)
}
const BRACE = 'M-111-200C-67-188-54-158-54-109V-68Q-54-6 0 0Q-54 6-54 68V109C-54 158-67 188-111 200'
grips.forEach((e, i) => { const p = e.firstElementChild; p.setAttribute('d', BRACE); if (!i) p.setAttribute('transform', 'translate(-111 0) scale(-1 1)'); for (const [k, v] of Object.entries({ fill: 'none', stroke: 'currentColor', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v); if (i) p.setAttribute('transform', 'translate(111 0)'); e.style.transform = 'translateY(-50%)' })
restart(); size()
let alive = true
document.fonts && document.fonts.ready.then(() => alive && paint())
run()
return {
  play,
  setTheme(t) { theme = t; dress(); paint() },
  setSound(v) { loud = !!v; if (loud) sound('on') },
  stop() { alive = false; off.abort(); cancelAnimationFrame(raf); clearTimeout(timer); eyes.disconnect(); tape.disconnect(); if (au) au.close(); root.classList.remove('game-periscope'); root.textContent = '' },
}
}
