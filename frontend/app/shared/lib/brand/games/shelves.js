// Bug catcher: a handheld LCD game for the 404 page. One module, no imports, no words inside.
//   const game = mount(root, { texts, theme: 'dark' | 'light', sound: false })
//   game.play()  game.setTheme(t)  game.setSound(on)  game.stop()
// Styles: bug-shelves.css. The rules live in createGame() and know nothing of the page: the bot plays the same code.

// ---- numbers of the game. Lanes and places run left to right: lower left, upper left, upper right, lower right
export const RULES = {
  steps: [5, 8, 8, 5],            // ticks from the edge of the screen to the braces
  slow: .60, fast: .17, ease: 110, // seconds in a tick: at the start, the limit, how many points it takes
  wave: 50, swing: .07,           // inside a wave the tick shortens by 2 x swing, then falls back
  rest: 2.4,                      // seconds without new bugs after every wave
  gap: [3.2, 1.5], gapEase: 90,  // ticks between two bugs, at the start and in the end
  react: [.28, .19], move: .13,   // a hand needs this long to see the next bug (at the start, in the end) and to pass one place
  late: .11,                      // a move that comes this late still catches
  hotEvery: [18, 28], hotWorth: 5, lifeAt: [200, 500], lives: 3, max: 999,
}

export function createGame({ random = Math.random, rules = RULES, on = () => {} } = {}) {
  const R = rules, rnd = (a, b) => a + random() * (b - a)
  const s = { mode: 'idle', t: 0, tick: 0, place: 1, bugs: [], points: 0, caught: 0, lives: R.lives, got: null, run: null, late: null, nextTick: .4 }
  let plan = [], lastAt = 0, lastLane = 1, hotIn = 12, relief = 0, restAt = 0
  const beat = () => {
    if (s.mode === 'idle') return .62
    const p = s.points, inWave = (p % R.wave) / R.wave
    return (R.fast + (R.slow - R.fast) * Math.exp(-p / R.ease)) * (1 + R.swing * (1 - 2 * inWave)) * (1 + relief)
  }
  // Arrivals are planned first, the start on the shelf follows from them: so two bugs never land closer than a hand can move
  function planAhead() {
    while (lastAt < s.tick + 12) {
      const b = beat() * .93, p = s.mode === 'idle' ? 0 : s.points
      let lane = random() * 4 | 0
      if (lane === lastLane && random() < .45) lane = random() * 4 | 0
      if (p < 12 && Math.abs(lane - lastLane) > 2) lane = lastLane < 2 ? 2 : 1
      const far = Math.abs(lane - lastLane)
      const need = far ? Math.ceil((R.react[1] + (R.react[0] - R.react[1]) * Math.exp(-p / R.gapEase) + R.move * far) / b) : 1
      const want = R.gap[1] + (R.gap[0] - R.gap[1]) * Math.exp(-p / R.gapEase)
      let at = lastAt + Math.max(need, Math.round(want * rnd(.6, 1.4)))
      if (restAt) { at += Math.round(R.rest / b); restAt = 0 }
      at = Math.max(at, s.tick + R.steps[lane] + 1)
      const hot = s.mode === 'play' && --hotIn <= 0
      if (hot) hotIn = Math.round(rnd(...R.hotEvery))
      plan.push({ lane, hot, start: at - R.steps[lane], at }); lastAt = at; lastLane = lane
    }
  }
  function clear(wait) { plan = []; s.bugs = []; s.late = null; lastAt = s.tick + wait; lastLane = s.place }
  function catchBug(b) {
    s.got = { place: b.lane, until: s.t + Math.min(.34, beat() * .8), hot: b.hot }
    if (s.mode !== 'play') return
    const was = s.points
    s.points = Math.min(R.max, was + (b.hot ? R.hotWorth : 1)); s.caught++; relief *= .9
    const wave = Math.floor(s.points / R.wave) > Math.floor(was / R.wave)
    if (wave) restAt = 1
    const back = R.lifeAt.some(n => was < n && s.points >= n) && s.lives < R.lives
    if (back) s.lives++
    on('catch', { ...b, wave, back })
    if (s.points >= R.max) { s.mode = 'over'; s.won = true; clear(0); on('over', s) }
  }
  function miss(b) {
    s.late = null
    if (s.mode !== 'play') return
    s.lives--; s.mode = 'miss'; clear(0); s.run = { lane: b.lane, k: 0, hot: b.hot, next: s.t + .3 }; on('miss', s)
  }
  function doTick() {
    s.tick++
    if (s.late) { const b = s.late; miss(b); if (s.mode !== 'play' && s.mode !== 'idle') return }
    planAhead()
    for (const b of s.bugs) b.k++
    const land = s.bugs.find(b => b.k >= R.steps[b.lane])
    s.bugs = s.bugs.filter(b => b !== land)
    while (plan.length && plan.some(p => p.start <= s.tick)) { const i = plan.findIndex(p => p.start <= s.tick), p = plan.splice(i, 1)[0]; s.bugs.push({ lane: p.lane, hot: p.hot, k: 0, at: p.at }) }
    if (s.mode === 'idle') { const n = s.bugs.filter(b => R.steps[b.lane] - b.k <= 3).sort((a, b) => a.at - b.at)[0]; if (n && n.lane !== s.place && !land) s.place += Math.sign(n.lane - s.place); if (land) s.place = land.lane }
    if (land) { if (land.lane === s.place) catchBug(land); else s.late = { ...land, until: s.t + R.late } }
    if (s.mode === 'play' || s.mode === 'idle') on('tick', s)
  }
  return {
    s, beat,
    start() { Object.assign(s, { mode: 'play', points: 0, caught: 0, lives: R.lives, got: null, run: null, won: false, place: 1, nextTick: s.t + .5 }); relief = restAt = 0; hotIn = Math.round(rnd(12, 18)); clear(4) },
    idle() { Object.assign(s, { mode: 'idle', got: null, run: null, place: 1, nextTick: s.t + .5 }); clear(2) },
    move(d) {
      if (s.mode !== 'play' && s.mode !== 'miss') return false
      const p = Math.max(0, Math.min(3, s.place + d)); if (p === s.place) return false
      s.place = p; on('move', s)
      if (s.late && s.late.lane === p) { const b = s.late; s.late = null; catchBug(b) }
      return true
    },
    advance(dt) {
      for (let left = dt; left > 1e-9;) {
        const d = Math.min(left, 1 / 120); left -= d; s.t += d
        if (s.got && s.t >= s.got.until) s.got = null
        if (s.late && s.t >= s.late.until) miss(s.late)
        if (s.mode === 'miss' && s.t >= s.run.next) {
          s.run.k++; s.run.next = s.t + .2
          if (s.run.k > 4) {
            s.run = null
            if (!s.lives) { s.mode = 'over'; on('over', s) } else { s.mode = 'play'; relief = .14; s.nextTick = s.t + .45; clear(3) }
          } else on('run', s)
        }
        if ((s.mode === 'play' || s.mode === 'idle') && s.t >= s.nextTick) { doTick(); s.nextTick = s.t + beat() }
      }
    },
  }
}

// ---- the picture. One drawing of 640 x 444; every figure has its fixed place, as on a real LCD
const W = 640, H = 444, COL = [160, 266.7, 373.3, 480], SLOPE = .27
const SHELL = 'M-52-52A52 52 0 0 1 52-52ZM-68-41H68V-11Q68 97 0 97Q-68 97-68-11Z', LEGS = 'M-75-47-99-72M75-47 99-72M-78 7h-24M78 7h24M-59 67-81 90M59 67 81 90', CROSS = 'M-21-3l42 42M21-3l-42 42'
const BRACES = 'M8.46 0l.58 1.68c-1.18.37-2 1.02-2.44 1.97-.45.93-.67 2-.67 3.22v3.06c0 .98-.2 1.88-.61 2.69-.4.8-1.03 1.43-1.9 1.9-.87.47-2.01.71-3.42.71v-1.8c1.12 0 1.93-.32 2.41-.95.5-.63.75-1.48.75-2.55V6.87c0-1.03.16-2 .47-2.9.33-.9.88-1.7 1.64-2.37A7.9 7.9 0 0 1 8.47 0Zm.58 27.3L8.46 29a8.16 8.16 0 0 1-3.19-1.6 5.78 5.78 0 0 1-1.64-2.37 8.6 8.6 0 0 1-.47-2.9v-3.04c0-.72-.11-1.34-.33-1.86A2.52 2.52 0 0 0 1.8 16a3.27 3.27 0 0 0-1.8-.44v-1.8a7.1 7.1 0 0 1 3.41.7 4.36 4.36 0 0 1 1.9 1.93c.42.8.62 1.7.62 2.69v3.04c0 .8.1 1.56.28 2.25a4.06 4.06 0 0 0 2.83 2.93ZM32.39 1.68 32.97 0c1.36.37 2.42.9 3.19 1.6a5.6 5.6 0 0 1 1.63 2.37c.32.9.48 1.87.48 2.9v3.06c0 .7.11 1.33.33 1.86.22.52.55.92 1.01 1.21.47.29 1.07.43 1.82.43v1.67c-1.4 0-2.54-.22-3.41-.67a4.35 4.35 0 0 1-1.92-1.84c-.4-.8-.6-1.68-.6-2.66V6.87c0-.8-.1-1.56-.28-2.25a4.3 4.3 0 0 0-.97-1.8 3.95 3.95 0 0 0-1.86-1.14ZM32.97 29l-.58-1.7c.78-.25 1.4-.62 1.84-1.14.46-.5.78-1.1.97-1.78.2-.7.3-1.44.3-2.25v-3.04c0-1 .2-1.88.6-2.66a4.27 4.27 0 0 1 1.92-1.83 7.41 7.41 0 0 1 3.4-.68v1.65c-1.1 0-1.9.32-2.4.96-.5.63-.75 1.48-.75 2.56v3.04c0 1.03-.16 2-.48 2.9a5.6 5.6 0 0 1-1.63 2.37 8.02 8.02 0 0 1-3.2 1.6Z'
const MARK = '<path d="M15.77 10.1V9.5A4.95 4.95 0 0 1 25.67 9.5V10.1M15.47 10.1H25.97Q27.47 10.1 27.47 11.6V13.77C27.47 20.25 25.45 24.2 20.72 24.2S13.97 20.25 13.97 13.77V11.6Q13.97 10.1 15.47 10.1Z" stroke-width="2.3"/><path d="M13.12 9.4L10.62 6.7M28.32 9.4L30.82 6.7M12.72 15.6L10.42 15.6M28.72 15.6L31.02 15.6M14.52 21.9L12.12 24.4M26.92 21.9L29.32 24.4" stroke-width="2"/><path d="M18.32 14l4.8 4.8m0-4.8l-4.8 4.8" stroke-width="2.1"/>'
const f1 = n => +n.toFixed(1)
const seg = (key, body, cls = '') => `<g class="gs-seg ${cls}" data-k="${key}">${body}</g>`
const bug = (x, y, scale, turn) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${turn}) scale(${scale})"><path d="${SHELL}"/><path class="gs-legs" d="${LEGS}"/><path class="gs-cut" d="${CROSS}"/></g>`
const mirror = (lane, x) => lane > 1 ? W - x : x

function where(lane, k) { // the middle of a bug on its way
  const up = lane === 1 || lane === 2, roll = up ? 5 : 3
  if (k < roll) { const x = up ? 32 + 46 * k : 24 + 45 * k; return [mirror(lane, x), (up ? 96 : 226) + SLOPE * x - 25, (lane > 1 ? -1 : 1) * (k * 105 - 20)] }
  const n = k - roll, y = up ? [196, 247, 298][n] : [250, 298][n]
  return [mirror(lane, (up ? COL[1] : COL[0]) - (n || !up ? 0 : 6) - (!up && !n ? 6 : 0)), y, (lane > 1 ? -1 : 1) * (roll * 105 - 20 + n * 70)]
}
const DIGIT = { a: [6, 0, 1], b: [36, 6, 0], c: [36, 40, 0], d: [6, 68, 1], e: [2, 40, 0], f: [2, 6, 0], g: [6, 34, 1] }
const LIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg']
function digits(x, y) {
  let out = ''
  for (let i = 0; i < 3; i++) for (const [n, [a, b, flat]] of Object.entries(DIGIT))
    out += seg(`d${i}${n}`, `<path transform="translate(${x + i * 54 + a} ${y + b})" d="${flat ? 'M0 4 4 0H24L28 4 24 8H4Z' : 'M0 4 4 0 8 4V24L4 28 0 24Z'}"/>`)
  return `<g transform="skewX(-5) translate(${f1(y * .09)} 0)">${out}</g>`
}
function shelf(up, right) { // a line of code: the bugs roll down along its words
  const words = up ? [[-14, 44], [40, 78], [128, 30], [168, 66]] : [[-14, 58], [54, 28], [92, 40]], under = up ? [[-14, 30], [26, 54], [90, 34]] : [[-14, 22], [18, 34]]
  const y0 = up ? 96 : 226, bar = (list, dy, h, c) => list.map(([x, w]) => `<rect class="${c}" x="${x}" y="${dy}" width="${w}" height="${h}" rx="${h / 2}"/>`).join('')
  return `<g transform="${right ? `translate(${W} 0) scale(-1 1) ` : ''}translate(0 ${y0}) rotate(${f1(Math.atan(SLOPE) * 57.3)})">${bar(words, 0, 11, 'gs-code')}${bar(under, 19, 9, 'gs-code2')}</g>`
}
const FLOOR = [244, 190, 136, 82]
function drawing(exit) {
  let live = digits(239, 34)
  for (let i = 0; i < 3; i++) live += seg(`life${i}`, `<path transform="translate(${W / 2 - 74 + i * 52} 122) scale(1.06)" d="${BRACES}"/>` + bug(W / 2 - 52 + i * 52, 135, .1, 0))
  for (let lane = 0; lane < 4; lane++) for (let k = 0; k < RULES.steps[lane]; k++) live += seg(`b${lane}-${k}`, bug(...where(lane, k).slice(0, 2), .215, where(lane, k)[2]))
  for (let p = 0; p < 4; p++) {
    const at = `translate(${f1(COL[p] - 20.7 * 2.48)} 336) scale(2.48)`
    live += seg(`c${p}`, `<path transform="${at}" d="${BRACES}"/>`) + seg(`g${p}`, `<g class="gs-line" transform="${at}">${MARK}</g><path class="gs-rays" d="M${f1(COL[p])} 326v-13M${f1(COL[p] - 22)} 329l-6-11M${f1(COL[p] + 22)} 329l6-11"/>`)
  }
  for (const side of [0, 1]) FLOOR.forEach((x, k) => { live += seg(`f${side}-${k}`, bug(side ? W - x : x, 423, .1, (side ? 1 : -1) * (k % 2 ? 16 : 4))) })
  return `<svg class="gs-lcd" viewBox="0 0 ${W} ${H}" aria-hidden="true">${shelf(1, 0)}${shelf(1, 1)}${shelf(0, 0)}${shelf(0, 1)}<path class="gs-floor" d="M68 438H572"/>${[36, W - 36].map(x => `<path class="gs-code" d="M${x - 20} 440V396a20 20 0 0 1 40 0V440Z"/><text class="gs-exit" x="${x}" y="364">${exit}</text>`).join('')}<g class="gs-shade" transform="translate(4 5)">${live}</g><g>${live}</g></svg>`
}

export function mount(root, { texts: T, theme = 'dark', sound = false } = {}) {
  const say = (k, v = {}) => (T[k] ?? '').replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '')
  const esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
  const KEY = 'bug404.shelves.best', calm = matchMedia('(prefers-reduced-motion: reduce)'), off = new AbortController(), sig = { signal: off.signal }
  let best = 0; try { best = +localStorage.getItem(KEY) || 0 } catch {}
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M14.500 5 7.500 12l7 7' : 'm9.500 5 7 7-7 7'}"/></svg>`
  const screw = '<svg class="gs-screw" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="m6.500 6.500 7 7m0-7-7 7"/></svg>'
  const box = document.createElement('div'); box.className = 'game-shelves'; box.dataset.theme = theme
  box.innerHTML = `<div class="gs-case" tabindex="0" role="application" aria-label="${esc(say('label'))}">${screw.repeat(4)}
<div class="gs-plate"><b>${esc(say('name'))}</b><span>${esc(say('model'))}</span></div>
<button class="gs-key gs-l" type="button" tabindex="-1" aria-label="${esc(say('left'))}">${arrow(-1)}</button>
<div class="gs-screen">${drawing(esc(say('exit')))}<div class="gs-start"><button class="gs-btn" type="button">${esc(say('play'))}</button></div><div class="gs-end" hidden><b></b><p></p><button class="gs-btn" type="button">${esc(say('again'))}</button></div></div>
<button class="gs-key gs-r" type="button" tabindex="-1" aria-label="${esc(say('right'))}">${arrow(1)}</button>
<div class="gs-foot"><span class="gs-best"></span><i></i></div></div>
<p class="gs-hint"><span class="gs-mouse">${esc(say('hintKeys'))}</span><span class="gs-touch">${esc(say('hintTouch'))}</span> ${esc(say('hintHot'))}</p><div class="gs-sr" aria-live="polite"></div>`
  root.append(box)
  const $ = q => box.querySelector(q), unit = $('.gs-case'), end = $('.gs-end'), start = $('.gs-start'), live = $('.gs-sr')
  const segs = {}; box.querySelectorAll('[data-k]').forEach(e => { (segs[e.dataset.k] ||= []).push(e) }) // a figure and its shade on the back of the glass
  let lit = new Set(), overAt = 0

  const game = createGame({ on: (what, x) => {
    if (what === 'tick') { const n = [...x.bugs].sort((a, b) => a.at - b.at)[0]; if (n && x.mode === 'play') beep('tick', n.lane) }
    if (what === 'catch') beep(x.back ? 'life' : x.wave ? 'wave' : x.hot ? 'hot' : 'catch')
    if (what === 'miss') { beep('miss'); live.textContent = say('missed', { lives: x.lives }) }
    if (what === 'run') beep('run')
    if (what === 'over') finish(x)
  } })
  const showBest = () => { $('.gs-best').textContent = best ? say('best', { best }) : '' }
  function finish(x) {
    const record = x.points > best
    if (record) { best = x.points; try { localStorage.setItem(KEY, best) } catch {} }
    overAt = performance.now(); showBest(); beep('over')
    end.children[0].textContent = say(x.won ? 'won' : 'over')
    end.children[1].textContent = say(record ? 'resultBest' : 'result', { points: x.points, best })
    end.hidden = false; live.textContent = `${end.children[0].textContent} ${end.children[1].textContent}`
  }
  function play() { end.hidden = start.hidden = true; live.textContent = ''; game.start(); unit.focus({ preventScroll: true }); run() }

  function draw() {
    const s = game.s, now = new Set(), text = s.mode === 'idle' ? '404' : String(s.points).padStart(3)
    ;[...text].forEach((c, i) => { if (c !== ' ') for (const n of LIT[+c]) now.add(`d${i}${n}`) })
    const blink = s.mode === 'miss' && s.run.k % 2 === 0 // the life just lost blinks out
    for (let i = 0; i < s.lives + (blink ? 1 : 0); i++) now.add(`life${i}`)
    for (const b of s.bugs) now.add(`b${b.lane}-${b.k}` + (b.hot ? '!' : ''))
    if (s.late) now.add(`b${s.late.lane}-${RULES.steps[s.late.lane] - 1}` + (s.late.hot ? '!' : ''))
    now.add(`c${s.place}`); if (s.got && s.got.place === s.place) now.add(`g${s.place}` + (s.got.hot ? '!' : ''))
    if (s.run && s.run.k < 4) { const from = s.run.lane === 0 || s.run.lane === 3 ? 1 : 0, k = s.run.k + from; if (k < 4) now.add(`f${s.run.lane > 1 ? 1 : 0}-${k}` + (s.run.hot ? '!' : '')) }
    for (const k of lit) if (!now.has(k)) segs[k.replace('!', '')].forEach(e => e.classList.remove('on', 'hot'))
    for (const k of now) if (!lit.has(k)) segs[k.replace('!', '')].forEach(e => { e.classList.add('on'); e.classList.toggle('hot', k.endsWith('!')) })
    lit = now
  }

  // ---- clock: stands in a hidden tab, off the screen, after the end; with less motion it also stands before the start
  let raf = 0, last = 0, seen = true
  function frame(t) { raf = requestAnimationFrame(frame); const dt = Math.min(.1, (t - last) / 1000); last = t; if (dt > 0) { game.advance(dt); holding(t); draw(); if (game.s.mode === 'over') run() } }
  function run() {
    const m = game.s.mode, want = !document.hidden && seen && m !== 'over' && !(m === 'idle' && calm.matches)
    if (want && !raf) { last = performance.now(); raf = requestAnimationFrame(frame) } else if (!want && raf) { cancelAnimationFrame(raf); raf = 0; release() }
  }
  document.addEventListener('visibilitychange', run, sig); calm.addEventListener('change', run, sig)
  const eye = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run() }); eye.observe(unit)

  // ---- hands: a press is a step, a held key goes on
  let held = 0, heldAt = 0
  const cap = { [-1]: $('.gs-l'), 1: $('.gs-r') }
  function step(d) {
    if (game.s.mode === 'idle') play()
    else if (game.s.mode === 'over') { if (performance.now() - overAt > 1200) play(); return }
    game.move(d); draw()
  }
  function press(d) { release(); held = d; heldAt = performance.now() + 300; cap[d].classList.add('down'); step(d) }
  function release(d) { if (d && d !== held) return; held = 0; cap[-1].classList.remove('down'); cap[1].classList.remove('down') }
  function holding(t) { if (held && t > heldAt) { heldAt = t + 130; game.move(held) } }
  const ARROW = { ArrowLeft: -1, ArrowRight: 1, KeyA: -1, KeyD: 1 }
  const mine = () => box.contains(document.activeElement) || !document.activeElement || document.activeElement === document.body
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !mine()) return
    if (ARROW[e.code]) { e.preventDefault(); if (!e.repeat) press(ARROW[e.code]); return }
    if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement === unit) { e.preventDefault(); if (!e.repeat && (game.s.mode === 'idle' || game.s.mode === 'over')) play() }
  }, sig)
  document.addEventListener('keyup', e => release(ARROW[e.code] || 9), sig)
  addEventListener('blur', () => release(), sig)
  unit.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.gs-btn')) return
    const r = unit.getBoundingClientRect(); unit.focus({ preventScroll: true }); e.preventDefault()
    if (game.s.mode !== 'over') press(e.clientX < r.left + r.width / 2 ? -1 : 1)
  }, sig)
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => release(), sig)
  unit.addEventListener('contextmenu', e => e.preventDefault(), sig)
  for (const b of box.querySelectorAll('.gs-btn')) b.addEventListener('click', play, sig)

  // ---- sound: the squeak of a piezo plate, made here
  let au = null, loud = false
  function beep(kind, lane = 0) {
    if (!loud || !au) return
    const note = (f, at, len, vol = .05) => { const t = au.currentTime + at, o = au.createOscillator(), v = au.createGain(); o.type = 'square'; o.frequency.value = f; v.gain.setValueAtTime(vol, t); v.gain.setValueAtTime(vol, t + len * .7); v.gain.linearRampToValueAtTime(0, t + len); o.connect(v).connect(au.destination); o.start(t); o.stop(t + len) }
    const tune = (list, len, vol) => list.forEach((f, i) => note(f, i * len, len * .9, vol))
    if (kind === 'tick') note([1050, 1250, 1450, 1650][lane], 0, .028, .035)
    if (kind === 'catch') tune([2100, 2800], .045)
    if (kind === 'hot') tune([2100, 2600, 3100, 3700], .05)
    if (kind === 'wave') tune([1570, 1980, 2350, 3140], .08)
    if (kind === 'life') tune([1570, 2350, 1980, 3140, 3140], .09)
    if (kind === 'miss') tune([520, 390, 290], .09, .07)
    if (kind === 'run') note(820, 0, .03, .04)
    if (kind === 'over') tune([1050, 880, 740, 520], .16)
  }
  function setSound(on) { loud = !!on; if (loud) { try { au = au || new (window.AudioContext || window.webkitAudioContext)(); au.resume(); beep('catch') } catch { loud = false } } }

  game.idle(); showBest(); if (sound) setSound(true); draw(); run()
  return {
    play, setSound,
    setTheme(t) { box.dataset.theme = t },
    stop() { off.abort(); eye.disconnect(); if (raf) cancelAnimationFrame(raf); raf = 0; if (au) au.close(); au = null; box.remove() },
  }
}
