// The yard of the 404 page for runaway.js: where the braces, the words and the aeroplane are, and the ways between
// them. `measure()` again after a resize or a font.
const rnd = (a, b) => a + Math.random() * (b - a)

export function yardMap(nf) {
  const $ = s => nf.querySelector(s)
  const box = el => { const r = nf.getBoundingClientRect(), q = el.getBoundingClientRect(); return [q.x - r.x, q.y - r.y, q.right - r.x, q.bottom - r.y] }
  const middle = el => { const [x, y, right, bottom] = box(el); return { x: (x + right) / 2, y: (y + bottom) / 2, w: right - x } }
  const map = { W: 0, H: 0, edge: 0, size: 1, home: { x: 0, y: 0 }, walls: [], go: [0, 0, 0, 0] }

  function measure() {
    map.home = middle($('.home-place')); map.size = map.home.w / 310; map.edge = 82 * map.size + 14
    map.W = nf.getBoundingClientRect().width; map.H = box($('.spine'))[1]; map.go = box($('.nf .go'))
    // What it walks around: the digits, the words, the buttons. In the air it passes behind them.
    map.walls = ['.four span', '.four span:last-child', '.nf h1', '.nf .lead', '.nf .go'].map(s => box($(s))).concat([...nf.querySelectorAll('.keep-off')].map(box))
  }
  const inWall = (x, y, pad) => map.walls.some(w => x > w[0] - pad && x < w[2] + pad && y > w[1] - pad && y < w[3] + pad)
  /** A free place on the ground; with `from` not near it. */
  function goal(from) {
    const { W, H, edge, size } = map
    for (let i = 0; i < 60; i++) { const x = rnd(edge, W - edge), y = rnd(edge, H - edge); if (!inWall(x, y, 74 * size + 20) && (!from || Math.hypot(x - from.x, y - from.y) > Math.min(W, H) * .5)) return { x, y } }
    return { x: W - 70, y: H - 70 }
  }
  /** A place on the aeroplane: smaller there, as it is farther from us. */
  function seat() { const all = nf.querySelectorAll('.perch'), perch = all[Math.floor(Math.random() * all.length)]; return { ...middle(perch), perch, z: .66 } }
  /** Where the next mark goes; with the line full, its first place. */
  const slot = () => middle(['.mark--next', '.marks__line--now .mark'].map($).find(el => el?.offsetWidth))

  /** How the walls push a walker at this place: added to its way. */
  function push(p) {
    let ax = 0, ay = 0; const pad = 74 * map.size + 26
    for (const w of map.walls) {
      const dx = p.x - Math.max(w[0], Math.min(p.x, w[2])), dy = p.y - Math.max(w[1], Math.min(p.y, w[3])), q = Math.hypot(dx, dy), k = (pad - q) / pad * 3.4
      if (!q) ay += (p.y < (w[1] + w[3]) / 2 ? -1 : 1) * 3; else if (q < pad) { ax += dx / q * k; ay += dy / q * k }
    }
    return [ax, ay]
  }

  /** A point of a flight, `e` 0…1. */
  const along = (p, q, bend, e) => { const s = Math.sin(e * Math.PI) * bend; return [p.x + (q.x - p.x) * e - (q.y - p.y) * s, p.y + (q.y - p.y) * e + (q.x - p.x) * s] }
  function crosses(p, q, bend) {
    const w = map.go; let n = 0
    for (let e = 0; e <= 1; e += .04) {
      const [x, y] = along(p, q, bend, e)
      if (x > w[0] - 70 && x < w[2] + 70 && y > w[1] - 70 && y < w[3] + 70) n++
      if (x < 0 || y < 0 || x > map.W || y > map.H) n += .5
    }
    return n
  }
  /** A flight that keeps off the buttons: nobody should press Home instead of the beetle. */
  function flight(p, first, from) {
    let best = { n: 1e9 }
    for (let i = 0; i < 30 && best.n; i++) { const to = i && !first.perch ? goal(from) : first, bend = rnd(-.45, .45), n = crosses(p, to, bend); if (n < best.n) best = { n, to, bend } }
    return best
  }
  return Object.assign(map, { measure, middle, goal, seat, slot, push, along, flight })
}
