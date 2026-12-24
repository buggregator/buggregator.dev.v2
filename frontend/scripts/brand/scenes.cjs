// One picture for every page, drawn from the parts of brand.js. The logo and the beetle are not redrawn.
// A picture is drawn around its own middle: wide, the free right side of the first screen (x from -230, 440 px of it
// are seen at 1440, the rest on wider screens, everything under y 175 goes behind the demo); phone, a strip.
// s = { L, R, ph }: where it may start and end.
const { bug, braces, at, motif, TONES, BRACE, n1 } = require('./brand.cjs')
const { beetle } = require('../../app/shared/lib/brand/beetles.js')

const rand = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296) }
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) }
const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from)
const g = (body, a = '') => `<g${a ? ' ' + a : ''}>${body}</g>`
const op = (v, body, more = '') => v < .035 ? '' : `<g opacity="${n1(v)}"${more ? ' ' + more : ''}>${body}</g>`
const line = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more ? ' ' + more : ''}/>`
const dot = (x, y, r, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${c}"/>`
// A beetle, `size` px tall; its group holds nothing else, so that it can fly off alone.
const B = (x, y, size, c, t, a = 0) => g(at(x, y, size / 200, bug(c, t.bg), a))
// A pair of braces round a point: height, distance of the tips, line.
const P = (x, y, h, dx, c, w, a = 0) => at(x, y, 1, braces(dx, h / 400, c, w * 400 / h), a)
const cell = (x, y, size, t, hot, a = 0) => g(at(x, y, size / 200, braces(208, .647, hot ? t.hotBrace : t.brace, 26) + at(0, 0, 1, bug(hot ? t.hot : t.bug, t.bg)), a))
// A beetle in the air or with its shell ajar. Written so that beetles.js leaves it alone.
const F = (x, y, size, c, t, a, pose = {}) => at(x, y, size / 200, beetle(c, t.bg, { open: 1, out: 1, beat: .8, tuck: 1, dark: t !== TONES.light, ...pose }).replace(/M-52-52A/g, 'M-52 -52A'), a)
// The outline of a beetle that is not there.
const ghost = (x, y, size, c, w, a = 0, cls = '') => at(x, y, size / 200, `<path${cls ? ` class="${cls}"` : ''} d="M-52-58A52 52 0 0 1 52-58M-68-38H68V-11Q68 97 0 97Q-68 97-68-11ZM-78 7h-24M78 7h24M-75-47l-24-25M75-47l24-25M-59 67l-22 23M59 67l22 23" fill="none" stroke="${c}" stroke-width="${n1(w * 200 / size)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${n1(.1)} ${n1(w * 2.1 * 200 / size)}"/>`, a)
// The brace itself stretched to any length and depth with a line of one weight; the tip looks up at a = 0.
const LONG = (x, y, len, deep, c, w, { a = 0, fill = 'none', cls = '', o = 1 } = {}) => {
  let i = 0, vertical = false
  const d = BRACE.replace(/([MCVQ])([^MCVQ]*)/g, (_, cmd, nums) => cmd + (nums.match(/-?[\d.]+/g) || []).map((v, k) => cmd === 'V' ? n1(+v * len / 400) : n1(k % 2 ? +v * len / 400 : +v * deep / 111)).join(' '))
  return `<path${cls ? ` class="${cls}"` : ''} transform="translate(${n1(x)} ${n1(y)}) rotate(${a - 90})" d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` stroke-opacity="${n1(o)}"` : ''}/>`
}
// How strong a thing is by its place: it goes out before the text and gets paler to the far right.
const near = (s, x, wide = 70) => (s.ph ? 1 : smooth((x - s.L) / wide)) * (1 - .55 * smooth((x - 120) / 700))
const SHELL = 'M-44-34H44V0Q44 40 0 40Q-44 40-44 0Z' // the back of the beetle as a brick

const S = {
  // One, close: the error you look at.
  sentry: (t, s) => P(s.ph ? 60 : 168, 74, 900, 372, t.brace, 30, -24) + B(s.ph ? 60 : 168, 74, s.ph ? 540 : 500, t.hot, t, -24),

  // Three signals of many lines come together in one place.
  opentelemetry: (t, s) => {
    let d = '', run = ''
    ;[-250, 20, 300].forEach((y, k) => range(7).forEach(i => {
      const y0 = y + i * 17 - 51, y1 = (k - 1) * 40 + (i - 3) * 5, p = `M${s.R} ${y0}C${s.ph ? 330 : 430} ${y0} ${s.ph ? 200 : 170} ${n1(y1)} 14 ${n1(y1)}`
      d += line(p, i === 3 ? t.bug : t.brace, i === 3 ? 4 : 2.2, `stroke-opacity="${n1(1 - Math.abs(i - 3) * .17)}"`)
      if (i % 3 === 0) run += line(p, t.fg, 5, `class="run" style="animation-delay:${-(k * 1.3 + i * .9)}s" stroke-dasharray=".1 260"`)
    }))
    return d + run + P(-112, 0, 214, 116, t.hotBrace, 13) + B(-112, 0, 112, t.hot, t, 90)
  },

  // The steps of a trace: every beetle has walked its own time.
  traces: (t, s) => [[-205, 640], [-190, 140], [-126, 92], [-126, 262], [-20, 96], [24, 130], [66, 330], [104, 88], [230, 260]].map(([x, w], i) => {
    const y = -152 + i * 47, hot = i === 3, x0 = s.ph ? x - 130 : x, e = x0 + w
    return op(hot ? 1 : .95 - .05 * i, line(`M${x0} ${y}H${e - 34}`, hot ? t.hot : i % 3 ? t.brace : t.bug, 13, 'stroke-opacity=".85"') + B(e, y, 42, hot ? t.hot : t.bug, t, 90))
  }).join(''),

  // One beetle at every moment, on one scale.
  requestTimeline: (t, s) => {
    const n = 11, x = i => -186 + i * 98 - (s.ph ? 150 : 0), y = i => i < 3 ? 96 : 100 - 240 * smooth((i - 1.2) / 5), hot = 3
    const pose = [{}, { open: .12, out: 0 }, { open: .5, out: .1 }, { open: .95, out: .7, beat: .3 }, { beat: 1 }, { beat: .1 }, { beat: .8 }, { beat: .2 }, { beat: 1 }, { beat: .4 }, { beat: .9 }]
    return line(`M${x(0) - 30} 158H${s.R}`, t.brace, 3) + range(60).map(i => x(0) - 30 + i * 18.4).filter(q => q < s.R).map((q, i) => line(`M${n1(q)} 158v${i % 5 ? 7 : 15}`, t.brace, 3)).join('') +
      range(n).map(i => x(i) > s.R + 60 ? '' : op(i === hot ? 1 : .3 + .5 * smooth(1 - Math.abs(i - hot) / 6), line(`M${n1(x(i))} ${n1(y(i) + 62)}V150`, t.brace, 2, 'stroke-dasharray=".1 9"') + F(x(i), y(i), 76 + (i > 2 ? 22 : 0), i === hot ? t.hot : t.bug, t, 34 + Math.min(i, 5) * 5, i > 2 ? pose[i] : { ...pose[i], tuck: 0 }), `class="moment" style="animation-delay:${n1(i * .28)}s"`)).join('')
  },

  // A wall of shells; one stays outside.
  csp: (t, s) => {
    const r = rand(8); let d = ''
    for (let i = -3; i <= 5; i++) for (let j = 0; j < 10; j++) {
      const x = 32 + j * 98 + (Math.abs(i) % 2) * 49, y = i * 84, v = near(s, x) * (.62 + r() * .38)
      if (x > s.R + 50) continue
      d += op(v, at(x, y, 1, `<path d="${SHELL}" fill="${j + Math.abs(i) % 2 < 1 ? t.bug : t.brace}"/>` + line('M-11-12l22 22M11-12l-22 22', t.bg, 7)))
    }
    return d + B(s.ph ? -150 : -128, 0, 138, t.hot, t, 90)
  },

  // The call tree: every brace holds the calls of one function; the heavy one is lit.
  profiler: (t, s) => {
    const node = (x, y, size, kids, hot) => {
      let d = B(x, y, size, hot ? t.hot : t.bug, t, 180)
      if (!kids) return d
      const xs = kids.map(k => k[0]), l = Math.min(...xs), r = Math.max(...xs), top = y + size * .62, deep = 26 + size * .12
      return LONG((l + r) / 2, top, r - l + 46, deep, t.brace, 4 + size * .05) .replace('translate(' + n1((l + r) / 2), 'translate(' + n1((l + r) / 2)) + d + kids.map(k => node(k[0], top + deep + k[1] * .62 + 8, k[1], k[2], k[3])).join('')
    }
    return node(70, -118, 92, [[-108, 58, [[-196, 32], [-150, 32], [-104, 32], [-32, 38]]], [70, 98, [[24, 40], [70, 40], [116, 40]], 1], [248, 62, [[180, 34], [226, 34], [272, 34], [318, 34]]]]) +
      op(.55, node(560, -118, 80, [[430, 48, [[390, 30], [430, 30], [470, 30]]], [560, 66, [[530, 34], [590, 34]]], [690, 48, [[650, 30], [700, 30], [750, 30]]]]))
  },

  // Memory climbs to its peak: braces laid down are hills.
  inspector: (t, s) => {
    const n = 13; let d = ''
    for (let i = 0; i < n; i++) d += LONG(24 + Math.sin(i * 1.1) * 5, -72 + i * 30, 640 + i * 86, 150 - i * 5, i ? (i % 3 ? t.brace : t.bug) : t.hotBrace, i ? 3 : 8, { fill: t.bg, cls: 'hill', o: i ? .95 - i * .05 : 1 }).replace('class="hill"', `class="hill" style="animation-delay:${n1(i * .22)}s"`)
    return at(0, s.ph ? 44 : 0, 1, `<g mask="url(#in)">${d}</g>` + B(24, -122, 86, t.hot, t, 0))
  },

  // A chart whose columns are counted out in beetles.
  metrics: (t, s) => {
    const H = [2, 3, 2, 4, 3, 4, 6, 3, 4, 2, 5, 3, 6, 4, 5, 3, 4, 2, 5], x0 = s.ph ? -416 : -196, top = s.ph ? 12 : 6; let d = line(`M${x0 - 30} 158H${s.R}`, t.brace, 4)
    H.forEach((h, j) => { const x = x0 + j * 53; if (x > s.R + 30) return; const hot = j === top % H.length; for (let i = 0; i < h; i++) d += op(near(s, x, 1) * (.5 + .5 * (i + 1) / h), B(x, 126 - i * 51, 42, hot && i === h - 1 ? t.hot : i === h - 1 ? t.bug : t.brace, t)) })
    return d
  },

  // Pause.
  xdebug: (t, s) => {
    let d = ''
    for (const side of [-1, 1]) for (let j = 0; j < 3; j++) for (let i = -4; i <= 4; i++) d += op(1 - .1 * Math.abs(i), B(side * (102 + j * 35), i * 37, 30, j === 1 ? t.bug : t.brace, t))
    return at(s.ph ? 0 : 6, 4, .92, d + B(0, 0, 122, t.hot, t)) + (s.ph ? '' : range(6).map(k => op(.3 - k * .045, line(`M${250 + k * 74} -152V152`, t.brace, 34))).join(''))
  },

  // Everything that falls is caught.
  httpDumps: (t, s) => {
    if (!s.ph) { // in px of the page: they fall past the window (x -184…624, y 122…743) and are caught under it
      const r = rand(12), fall = [[-150, 92, 40], [-60, 104, 52], [40, 88, 36], [150, 100, 56], [262, 90, 42], [360, 106, 50], [470, 92, 38], [566, 100, 54]]
      for (let i = 0; i < 40; i++) fall.push([664 + r() * r() * 560, 90 + i * 19.5, 34 + r() * 30])
      const inside = [[-70, 812, 40], [24, 806, 52], [118, 816, 44], [340, 812, 50], [430, 806, 42], [512, 814, 46]]
      return LONG(220, 872, 800, 74, t.hotBrace, 15, { a: 180 }) + [...fall, ...inside].map(([x, y, z], i) => op(x > 620 ? .95 - (x - 640) / 900 : .9, B(x, y, z, z > 45 ? t.bug : t.brace, t, r() * 360))).join('') + B(224, 800, 92, t.hot, t, 18)
    }
    const r = rand(33), one = [[-150, -128, 48], [-70, -56, 60], [22, -150, 44], [92, -74, 70], [176, -146, 56], [-168, -20, 40], [184, -8, 42], [-40, 60, 52], [60, 46, 88, 1], [140, 78, 44], [-118, 66, 44]]
    let d = LONG(8, 158, 460, 62, t.hotBrace, 15, { a: 180 })
    one.forEach(([x, y, z, hot]) => { d += op(hot ? 1 : .5 + z / 160, B(x, y, z, hot ? t.hot : z > 50 ? t.bug : t.brace, t, r() * 360)) })
    for (const m of [1, 2]) { const cx = m * 330 + 60; if (cx - 160 > s.R) continue; d += op(.5 - m * .13, LONG(cx, 158, 250, 40, t.brace, 10, { a: 180 }) + range(7).map(i => B(cx - 100 + r() * 200, -150 + i * 38, 30 + r() * 22, t.brace, t, r() * 360)).join('')) }
    if (s.ph) d += op(.6, LONG(-330, 158, 180, 36, t.brace, 10, { a: 180 }) + range(5).map(i => B(-390 + r() * 120, -130 + i * 46, 30 + r() * 20, t.brace, t, r() * 360)).join(''))
    return d
  },

  // Calls walk along their wires; one is held at the gate.
  proxy: (t, s) => {
    const L = s.ph ? s.L - 60 : -205, y = [-126, -42, 42, 126]; let d = ''
    y.forEach((q, i) => {
      const step = [170, 230, 0, 200][i]
      d += i === 2 ? line(`M${L} ${q}H-10`, t.hotBrace, 6) + line(`M70 ${q}H${s.R}`, t.brace, 6, 'stroke-dasharray=".1 18"') : line(`M${L} ${q}H${s.R}`, t.brace, 6)
      if (step) d += g(range(Math.ceil((s.R - L) / step) + 1).map(k => at(L + k * step + i * 30, q, .27, bug(t.bug, t.bg), 90)).join(''), `class="walk w${step}"`)
    })
    return `<g mask="url(#in)">${d}</g>` + P(30, 0, 340, 152, t.hotBrace, 16) + B(30, 42, 78, t.hot, t, 90)
  },

  // The answers are not there yet; one already is.
  mock: (t, s) => {
    let d = ''
    for (let i = -1; i <= 1; i++) for (let j = s.ph ? -3 : -1; j <= 5; j++) {
      const x = j * 158 + 2, y = i * 124
      if (x > s.R + 60) continue
      d += !i && !j ? cell(x, y, 84, t, 1) : op(near(s, x + 90) * .95, at(x, y, 84 / 200, braces(208, .647, t.brace, 22)) + ghost(x, y, 84, t.bug, 3.4, 0, 'dash'))
    }
    return d
  },

  // A value inside a value inside a value.
  dumps: (t, s) => at(s.ph ? 0 : 26, 0, 1, [[960, 560, 40], [700, 408, 32], [470, 282, 25], [300, 186, 18], [178, 112, 13]].map(([h, dx, w], i) => g(P(0, 0, h, dx, [t.brace, t.bug, t.brace, t.bug, t.hotBrace][i], w), `class="nest" style="animation-delay:${n1((4 - i) * .18)}s"${i < 2 && !s.ph ? ' mask="url(#in)"' : ''}`)).join('') + B(0, 0, 104, t.hot, t)),

  // Sheets of paper, the beetle is on the top one.
  htmlPages: (t, s) => {
    const sheet = (x, y, a, body = '', o = 1) => op(o, `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-120" y="-155" width="240" height="330" rx="16" fill="${t.panel}" stroke="${t.brace}" stroke-width="5"/><path d="M-120-112H120" stroke="${t.brace}" stroke-width="5"/>${[0, 1, 2].map(i => dot(-98 + i * 17, -134, 5, t.brace)).join('')}${body}</g>`)
    const far = s.ph ? [[-330, 30, -14, .5], [330, 20, 15, .5]] : [[620, 60, 24, .3], [440, 50, 18, .5]]
    return far.map(([x, y, a, o]) => sheet(x, y, a, '', o)).join('') + sheet(190, 34, 13, '', .8) + sheet(104, 22, 6, line('M-86-76H40M-86-40H86M-86-4H60', t.line, 14)) + sheet(-20, 12, -5, line('M-84 112H84M-84 142H30', t.line, 13) + B(0, -4, 150, t.hot, t, 14))
  },

  // A stream of lines, close together: the rows of the book, small.
  logs: (t, s) => { const w = s.R - s.L, h = 760; return `<g transform="translate(${s.L} -250)">${motif({ w, h, mode: 'code', tone: t, x: (40 - s.L) / w, y: (s.ph ? 250 : 226) / h, size: 74 / Math.min(w, h), seed: 11, angle: -13, free: s.ph ? 'none' : 'left', edge: 0 })}</g>` },

  // Nose to tail; one waits longer than the others.
  queues: (t, s) => {
    const R = 52, l = s.ph ? -340 : -140, r = s.ph ? 340 : 150, rows = [-130, -26, 78, 182], pts = []
    const push = (x, y, a) => pts.push([x, y, a]); const step = 57
    let path = `M${s.R} ${rows[0]}H${l}A${R} ${R} 0 0 0 ${l} ${rows[1]}H${r}A${R} ${R} 0 0 1 ${r} ${rows[2]}H${l}A${R} ${R} 0 0 0 ${l} ${rows[3]}H${s.R}`
    const arc = Math.PI * R, segs = [[s.R - l, u => [s.R - u, rows[0], -90]], [arc, u => { const q = u / R; return [l - R * Math.sin(q), rows[0] + R - R * Math.cos(q), -90 - q * 57.3] }], [r - l, u => [l + u, rows[1], 90]], [arc, u => { const q = u / R; return [r + R * Math.sin(q), rows[1] + R - R * Math.cos(q), 90 + q * 57.3] }], [r - l, u => [r - u, rows[2], -90]], [arc, u => { const q = u / R; return [l - R * Math.sin(q), rows[2] + R - R * Math.cos(q), -90 - q * 57.3] }], [s.R - l, u => [l + u, rows[3], 90]]]
    let u = 20
    for (const [len, f] of segs) { while (u < len) { push(...f(u)); u += step } u -= len }
    const hot = pts.findIndex(p => p[1] === rows[1] && p[0] > (s.ph ? 0 : 10))
    return line(path, t.brace, 50, 'stroke-opacity=".28"') + pts.map(([x, y, a], i) => i === hot - 1 ? '' : B(x, y, i === hot ? 50 : 41, i === hot ? t.hot : t.bug, t, a)).join('')
  },

  // Round the clock; one hour nobody came.
  cron: (t, s) => {
    const c = 8, r = 146
    return at(c, 2, 1, range(60).map(i => { const a = i * Math.PI / 30, q = i % 5 ? 196 : 192; return dot(Math.sin(a) * q, -Math.cos(a) * q, i % 5 ? 2.4 : 5, i % 5 ? t.brace : t.bug) }).join('') +
      range(12).map(i => { const a = i * 30, x = Math.sin(a / 57.296) * r, y = -Math.cos(a / 57.296) * r; return i === 2 ? ghost(x, y, 58, t.hotBrace, 3.6, a) : B(x, y, i === 3 ? 66 : 56, i === 3 ? t.hot : t.bug, t, a) }).join('') +
      line('M0 0L-46 27', t.hotBrace, 13) + g(line('M0 0V-88', t.hotBrace, 7), 'class="hand"') + dot(0, 0, 11, t.hotBrace)) +
      [1, 2, 3].map(k => op(.5 - k * .12, `<circle cx="${c}" cy="2" r="${196 + k * 74}" fill="none" stroke="${t.brace}" stroke-width="3" ${s.ph ? '' : 'mask="url(#in)"'}/>`)).join('')
  },

  // Letters on the wing.
  email: (t, s) => {
    const fly = [[96, -112, 78, -58], [190, 40, 92, -78], [330, -90, 66, -64], [330, 96, 58, -92], [470, 10, 60, -70], [600, -110, 50, -60], [640, 90, 46, -84], ...(s.ph ? [[-250, -90, 62, -100], [-330, 70, 72, -76]] : [])]
    const way = (x, y, a, n) => { const q = (a + 90) / 57.296, k = 150; return line(`M${x} ${y}q${n1(Math.cos(q) * k * .5 + 20 * n)} ${n1(Math.sin(q) * k * .5 - 26 * n)} ${n1(Math.cos(q) * k)} ${n1(Math.sin(q) * k)}`, t.brace, 4, 'stroke-dasharray=".1 13" stroke-opacity=".7"') }
    return fly.map(([x, y, z, a], i) => op(1 - i * .08, way(x, y, a, i % 2 ? 1 : -1) + F(x, y, z, i % 2 ? t.brace : t.bug, t, a, { beat: [.9, .2, .6][i % 3] }), `class="bob" style="animation-delay:${-i * .7}s"`)).join('') +
      g(way(-70, 24, -64, -1.6) + F(-70, 24, 168, t.hot, t, -64, { beat: .85 }), 'class="bob"')
  },

  // Braces hold the phones, their echo runs to the edge. Wide: in px of the page, y from the top.
  sms: (t, s) => {
    if (!s.ph) {
      const side = (m, x, n, flat) => range(n).map(i => n - 1 - i).map(i => g(LONG(x + m * (71 * flat * 2 + i * 14), 429, 540 * (1 + i * .02), 74 * flat * 2, i > 8 ? t.brace : t.bug, i ? 2.4 : 9, { a: 90 * m }), `stroke-opacity="${n1(1 - i / n)}" class="echo" style="animation-delay:${n1(i * .12)}s"`)).join('')
      return side(-1, -196, 1, .3) + side(1, 632, 15, .5) + B(690, 132, 58, t.hot, t, 38)
    }
    return at(20, 0, 1, range(15).map(i => 14 - i).map(i => g(P(0, 0, 300 + i * 9, 150 + i * 15, i > 8 ? t.brace : t.bug, i ? 2.6 : 9), `stroke-opacity="${n1(1 - i / 15)}" class="echo" style="animation-delay:${n1(i * .12)}s"`)).join('') + B(0, 0, 150, t.hot, t))
  },

  // One calls, everybody hears.
  broadcast: (t, s) => {
    let d = ''
    for (let k = 1; k <= 7; k++) {
      const r = 46 + k * 57, n = Math.round(r * 2 * Math.PI / 58); let ring = ''
      for (let i = 0; i < n; i++) { const a = i / n * 360 + k * 11, x = Math.sin(a / 57.296) * r, y = -Math.cos(a / 57.296) * r; if (x < s.L + 20 || x > s.R || y > 330 || y < -230) continue; ring += op(near(s, x), at(x, y, .15 + .012 * k, bug(k % 2 ? t.bug : t.hotBrace, t.bg), a)) }
      d += g(op(1 - k * .09, ring), `class="ring" style="animation-delay:${n1(k * .3)}s"`)
    }
    return at(6, 0, 1, d + B(0, 0, 112, t.hot, t))
  },

  // Question, answer.
  llm: (t, s) => {
    const say = (x, y, w, h, side, c, fill = 'none', lw = 9) => at(x, y, 1, `<path transform="scale(${side} 1)" d="M${-w / 2} ${-h / 2}H${w / 2}V${h * .12}Q${w / 2} ${h / 2} ${w / 2 - h * .5} ${h / 2}H${-w / 2 + 66}L${-w / 2 + 18} ${h / 2 + 46}V${h / 2 - 8}Q${-w / 2} ${h * .4} ${-w / 2} ${h * .1}Z" fill="${fill}" stroke="${c}" stroke-width="${lw}" stroke-linejoin="round"/>`)
    const typing = (x, y, z, c) => [0, 1, 2].map(i => g(at(x + (i - 1) * z * 1.45, y, z / 200, bug(c, t.brace)), `class="type" style="animation-delay:${n1(i * .22)}s"`)).join('')
    const far = s.ph ? op(.45, say(-350, 40, 190, 120, 1, t.brace) + say(370, -40, 200, 130, -1, t.brace)) : op(.45, say(430, -96, 200, 120, 1, t.brace) + say(520, 66, 250, 120, -1, t.brace))
    return far + say(-70, -62, 262, 176, 1, t.hotBrace) + B(-70, -66, 122, t.hot, t, -8) + say(112, 88, 250, 112, -1, t.brace, t.brace) + typing(112, 84, 46, t.fg)
  },

  // Its legs reach every tool.
  mcp: (t, s) => {
    const far = s.ph ? 170 : 0, legs = [['M-46-34C-90-60-100-110-150-112H' + (-190 - far), -190 - far, -112], ['M-52 6H' + (-196 - far), -196 - far, 6], ['M-40 46C-80 70-96 124-150 124H' + (-190 - far), -190 - far, 124], ['M46-34C90-60 90-128 130-128H' + (184 + far), 184 + far, -128], ['M52 6H' + (196 + far), 196 + far, 6], ['M40 46C80 70 90 134 130 134H' + (184 + far), 184 + far, 134]]
    const more = [[-128, 290], [6, 310], [134, 290]].map(([y, x]) => s.ph ? '' : op(.5, line(`M${x} ${y}H${s.R}`, t.brace, 8) + line(`M${x} ${y}h.1`, t.bug, 26))).join('')
    return more + legs.map(([p, x, y], i) => line(p, t.hot, 13) + line(p, t.fg, 6, `class="run" style="animation-delay:${-i * .8}s" stroke-dasharray=".1 260"`) + P(x + (x < 0 ? -2 : 2), y, 64, 36, t.hotBrace, 7) + dot(x, y, 12, t.hotBrace)).join('') + B(0, 0, 190, t.hot, t)
  },

  // The run of the tests: dots, and one that failed.
  testing: (t, s) => {
    const r = rand(5), p = 45; let d = ''; const cols = Math.ceil((s.R - s.L) / p)
    for (let i = -4; i <= 7; i++) for (let j = 0; j < cols; j++) {
      const x = s.L + 26 + j * p, y = i * p, k = (i + 4) * cols + j, done = i < 1 || (i === 1 && x < 60)
      const hot = i === 0 && Math.abs(x - 28) < p / 2
      if (!s.ph && x > 520 && r() < .3) continue
      d += hot ? B(x, y, 52, t.hot, t) : done ? op(near(s, x + 60) * (.45 + r() * .55), B(x, y, 25, r() < .3 ? t.bug : t.brace, t), `class="tick" style="animation-delay:${n1((j + i * 3) * .09 + 2)}s"`) : op(near(s, x + 60) * .8, dot(x, y, 3.6, t.brace))
    }
    return d
  },

  // A crowd above, yours below.
  feedFilters: (t, s) => {
    const r = rand(21); let d = ''
    ;[[-138, 11, 300, 38], [-64, 7, 190, 44], [16, 3, 88, 54]].forEach(([y, n, half, z], k) => {
      const wide = s.ph ? half * 1.4 : half * .72, m = s.ph ? n + 2 : n - (k ? 0 : 3)
      for (let i = 0; i < m; i++) { const x = (m === 1 ? 0 : (i / (m - 1) * 2 - 1) * wide) + (r() - .5) * 12; d += op(.55 + .2 * k, B(x, y + (r() - .5) * 14, z, k === 2 ? t.bug : i % 2 ? t.brace : t.bug, t, r() * 360)) }
      d += LONG(0, y + 40, 2 * wide + 60, 12, t.hotBrace, 5, { a: 180, o: .75 })
    })
    if (!s.ph) for (let i = 0; i < 26; i++) { const x = 270 + r() * (s.R - 270), y = -170 + r() * 360; d += op(.34 * (1 - x / 1100), B(x, y, 38, t.brace, t, r() * 360)) }
    return at(0, s.ph ? -34 : 0, 1, d + B(0, 112, 96, t.hot, t))
  },

  // Every team in its own braces.
  teams: (t, s) => {
    const group = (x, y, h, hot, o = 1) => op(o, at(x, y, 1, motif({ mode: 'group', w: 2, h: 2, x: 0, y: 0, size: h / 2, tone: t, hot })))
    return s.ph ? group(-300, 16, 200, false, .6) + group(0, 0, 300, true) + group(290, -10, 220, false, .7) + group(480, 30, 160, false, .4)
      : group(-150, -96, 150, false, .75) + group(-128, 104, 118, false, .55) + group(48, 8, 300, true) + group(258, -92, 178, false, .8) + group(262, 112, 150, false, .6) + group(430, 10, 240, false, .5) + group(610, -80, 170, false, .35)
  },

  // Off they go, the first one leads.
  webhooks: (t, s) => {
    const a = 62, q = (a - 90) / 57.296, dir = [Math.cos(q), Math.sin(q)], side = [-dir[1], dir[0]], X = s.ph ? 60 : 78, Y = -34; let d = ''
    for (let k = 1; k <= 4; k++) for (const m of [-1, 1]) { const x = X - dir[0] * k * 84 + side[0] * m * k * 66, y = Y - dir[1] * k * 84 + side[1] * m * k * 66; if (!s.ph && x < s.L + 30) continue; d += op(1 - k * .15, F(x, y, 88 - k * 8, t.bug, t, a, { beat: k % 2 ? .3 : .9 }), `class="bob" style="animation-delay:${-(k * .5 + (m > 0 ? .2 : 0))}s"`) }
    const wind = [[-60, 250], [40, 330], [120, 420]].map(([y, x]) => line(`M${x} ${y - 90}h${s.R - x > 180 ? 180 : 60}`, t.brace, 7, 'stroke-dasharray="90 34 20 400"')).join('')
    return wind + d + g(F(X, Y, 128, t.hot, t, a, { beat: .9 }), 'class="bob"')
  },

  // Looking over the edge of the window.
  jetbrains: (t, s) => {
    const list = s.ph ? [[-330, 150, 190, -6], [-160, 176, 230, 5], [20, 92, 260, 0, 1], [200, 170, 220, -7], [360, 140, 190, 6]] : [[-138, 178, 210, -7], [50, 96, 290, 3, 1], [252, 176, 230, 8], [440, 196, 200, -5], [620, 170, 210, 4]]
    return list.map(([x, y, z, a, hot], i) => op(hot ? 1 : .9 - i * .08, B(x, y, z, hot ? t.hot : i % 2 ? t.brace : t.bug, t, a))).join('')
  },

  // Found: a glass over the crowd.
  tips: (t, s) => {
    const r = rand(9), R = 118, cx = -30, cy = -10; let d = ''
    for (let i = -4; i <= (s.ph ? 7 : 2); i++) for (let j = -8; j <= 15; j++) { const x = j * 62 + (Math.abs(i) % 2) * 31, y = i * 50; if (x < s.L || x > s.R || Math.hypot(x - cx, y - cy) < R + 20 || (x > 40 && x < 150 && Math.abs(x - cx - (y - cy)) < 40 && y > 40)) continue; d += op(near(s, x + 40) * (.4 + r() * .45), B(x, y, 30, r() < .35 ? t.bug : t.brace, t, r() * 360)) }
    return d + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${t.hotBrace}" stroke-width="16"/>` + line(`M${cx + 96} ${cy + 96}L${cx + 158} ${cy + 158}`, t.hotBrace, 26) + B(cx, cy, 142, t.hot, t, 16)
  },

  // Thank you.
  sponsors: (t, s) => {
    const p = 31; let d = ''
    for (let i = -7; i <= 7; i++) for (let j = -8; j <= 8; j++) { const x = (j + (Math.abs(i) % 2) * .5) / 6, y = -(i - .6) / 5.6, f = (x * x + y * y - 1) ** 3 - x * x * y * y * y; if (f > 0) continue; const hot = i === -1 && j === 0; d += B((j + (Math.abs(i) % 2) * .5) * p, i * p, hot ? 58 : 27, hot ? t.hot : (i + j) % 2 ? t.bug : t.brace, t, hot ? 0 : (j * 40 + i * 25) % 360) }
    const more = s.ph ? [[-330, 0], [330, 0]] : [[370, -10], [-1010, 14], [-1230, -20]]
    return at(-10, -8, .9, d) + more.map(([x, y], k) => op(.42 - k * .1, at(x, y, .5, d.replaceAll(t.hot, t.brace)))).join('')
  },
}

// Strips at the bottom of the footer: quiet, one colour, no orange.
const FOOT = {
  // Home, tips: they look out from under the edge.
  peek: t => { const r = rand(12); let d = ''; for (let x = 30, i = 0; x < 2560; i++) { const z = 74 + r() * 62; d += B(x, 176 - r() * 48, z, i % 3 ? t.brace : t.bug, t, (r() - .5) * 26); x += z * 1.16 + 8 + r() * 30 } return d },
  // Errors, performance: a ridge.
  ridge: t => { let d = ''; for (let i = 0; i < 6; i++) for (let k = -1; k < 6; k++) d += LONG(k * 560 + (i % 2 ? 280 : 40) + i * 22, 34 + i * 20, 520, 84, i % 2 ? t.brace : t.bug, 2.4, { fill: t.bg, o: .9 - i * .08 }); return d },
  // HTTP, logs and jobs: in single file.
  walk: t => line('M0 104H2560', t.brace, 3) + g(range(30).map(i => at(i * 96 - 96, 78, .2, bug(i % 4 ? t.brace : t.bug, t.bg), 90)).join(''), 'class="walk w96"'),
  // Mail, AI: empty braces, a voice in between.
  echo: t => range(9).map(k => range(6).map(i => P(160 + k * 280, 78, 84 + i * 7, 34 + i * 17, i ? t.brace : t.bug, i ? 2 : 6).replace('<g ', `<g stroke-opacity="${n1(1 - i / 6.5)}" `)).join('')).join(''),
  // The team: shoulder to shoulder.
  crowd: t => { let d = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 46; j++) d += op(.35 + i * .2, B(j * 58 + (i % 2) * 29, 44 + i * 37, 38, i % 2 ? t.brace : t.bug, t, (i + j) % 2 * 180)); return d },
}

// The first screen of the home page: all free, every one at its own angle and size.
// One is held by its braces, the others run about, every size and way.
const swarm = (t, list, x0, y0, z0, a0) => list.map(([x, y, z, a], i) => op(.95 - (Math.abs(x) > 760 ? .25 : 0) - (i % 3) * .14, B(x, y, z, i % 3 === 1 ? t.brace : t.bug, t, a))).join('') + cell(x0, y0, z0, t, 1, a0)
const homeHero = t => swarm(t, [[668, 118, 92, -38], [330, 118, 62, 62], [694, 262, 116, 146], [312, 292, 78, -58], [590, 356, 66, 214], [438, 372, 88, 20], [800, 170, 70, 80], [850, 330, 128, -24], [960, 120, 100, 160], [1010, 250, 60, -70], [1130, 330, 90, 40], [1180, 140, 124, -30]], 494, 214, 138, 24)
const homeHeroPhone = t => swarm(t, [[-60, 38, 44, -40], [-142, 104, 58, 130], [176, 36, 42, 70], [182, 128, 54, -30], [-52, 132, 36, 200], [-168, 26, 32, 20], [270, 70, 60, 10], [-270, 80, 60, 10]], 62, 82, 74, 24)

// id: ground, clickable, what the picture says. Order of the menu.
const PAGES = {
  sentry: ['dark', 1, 'One beetle, close'], opentelemetry: ['blue', 0, 'Three signals run together into one'], traces: ['dark', 1, 'Steps of a trace, each beetle walked its own time'], requestTimeline: ['dark', 0, 'One beetle at every moment, on one scale'], csp: ['dark', 1, 'A wall of shells, one stays outside'],
  profiler: ['dark', 1, 'The call tree, the heavy call is lit'], inspector: ['blue', 0, 'Hills of memory, the beetle on the peak'], metrics: ['dark', 1, 'A chart counted out in beetles'], xdebug: ['dark', 1, 'The pause sign'],
  httpDumps: ['dark', 1, 'Everything that falls is caught'], proxy: ['blue', 0, 'Calls on their wires, one held at the gate'], mock: ['dark', 0, 'Answers that are not there yet, one is'],
  dumps: ['dark', 0, 'A value inside a value inside a value'], htmlPages: ['light', 1, 'Sheets of paper, the beetle on top'], logs: ['dark', 1, 'A dense stream of lines'], queues: ['dark', 1, 'Nose to tail in a queue'], cron: ['blue', 0, 'Round the clock, one hour nobody came'],
  email: ['light', 0, 'Letters on the wing'], sms: ['dark', 0, 'Echo of what was sent'], broadcast: ['blue', 0, 'One calls, rings of beetles hear'],
  llm: ['dark', 0, 'A question and an answer being typed'], mcp: ['blue', 0, 'Legs that reach every tool'], testing: ['dark', 0, 'Tiny ones: a test run, one failed'],
  feedFilters: ['dark', 1, 'A crowd above, yours below'], teams: ['dark', 1, 'Every team in its own braces'], webhooks: ['blue', 0, 'A flight in formation, one leads'], jetbrains: ['dark', 1, 'They look over the edge of the window'],
  tips: ['dark', 1, 'A glass over the crowd'], sponsors: ['dark', 1, 'A heart'],
}
module.exports = { S, FOOT, PAGES, homeHero, homeHeroPhone, TONES }
