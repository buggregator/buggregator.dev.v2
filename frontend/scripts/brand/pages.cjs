// Draws the pictures of the pages (scenes.cjs): public/brand/pages/<id>.svg and <id>-phone.svg, the first screen
// of home and the strips of the footer. Run after a change and commit the files:
//   node scripts/brand/pages.cjs
const fs = require('fs'), path = require('path'), { S, FOOT, PAGES, homeHero, homeHeroPhone, TONES } = require('./scenes.cjs')
const out = path.join(__dirname, '../../public'), W = 2560
// Life of its own; <file>.svg#still shows the same picture without it (an <img> does not always learn of reduced motion). Names carry the id: an inlined picture never touches another.
const LIFE = {
  run: 'stroke-dashoffset:0;animation:run 5.2s linear infinite|to{stroke-dashoffset:-260px}',
  moment: 'animation:moment 5s ease-in-out infinite|0%,30%,to{opacity:var(--o)}8%{opacity:1}',
  hill: 'animation:hill 6s ease-in-out infinite|50%{translate:0 5px}',
  hand: 'animation:hand 24s steps(24) infinite|to{transform:rotate(360deg)}',
  bob: 'animation:bob 3.4s ease-in-out infinite|50%{translate:0 -9px}',
  echo: 'animation:echo 4.2s ease-in-out infinite|0%,40%,to{opacity:1}14%{opacity:.35}',
  breath: 'animation:breath 7s ease-in-out infinite|0%,64%,to{opacity:1}26%{opacity:.5}',
  nest: 'animation:nest 4.6s ease-in-out infinite|0%,44%,to{transform:none}14%{transform:scaleX(1.03)}',
  ring: 'animation:ring 4.4s ease-in-out infinite|0%,50%,to{opacity:1}16%{opacity:.3}',
  type: 'animation:type 1.7s ease-in-out infinite|0%,50%,to{translate:0 0}22%{translate:0 -13px}',
  tick: 'animation:tick 5.5s ease-in-out infinite|0%,30%,to{opacity:var(--o)}8%{opacity:1}',
  dash: 'animation:dash 9s linear infinite|to{stroke-dashoffset:-102px}',
  walk: '',
}
function live(id, body) {
  let css = ''
  for (const k in LIFE) if (LIFE[k] && new RegExp(`class="${k}"`).test(body)) { const [rule, frames] = LIFE[k].split('|'), name = `${id}-${k}`; css += `.${name}{${rule.replace(`animation:${k}`, `animation:${name}`)}}@keyframes ${name}{${frames}}`; body = body.replaceAll(`class="${k}"`, `class="${name}"`) }
  body = body.replace(/class="walk w(\d+)"/g, (_, n) => { const name = `${id}-w${n}`; if (!css.includes(name + '{')) css += `.${name}{animation:${name} ${(n / 26).toFixed(1)}s linear infinite}@keyframes ${name}{to{translate:${n}px 0}}`; return `class="${name}"` })
  // a flicker goes back to the strength of its own thing
  body = body.replace(/opacity="([\d.]+)" class="([\w-]+-(?:moment|tick))" style="/g, 'opacity="$1" class="$2" style="--o:$1;')
  return css ? `<style>@media (prefers-reduced-motion:no-preference){${css}}#still:target *{animation:none!important}</style><g id="still">${body}</g>` : body
}
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`
const save = (f, t) => { fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.writeFileSync(path.join(out, f), t) }
// Pages laid out in their own way. Email: a band above the demo, y 72…272; HTTP dumps, SMS: round the demo, in px of the page.
const PLACE = { email: { x: 200, y: 136, k: .52 }, httpDumps: { x: 0, y: 0, k: 1, h: 1220 }, sms: { x: 0, y: 0, k: 1, h: 960 }, tips: { x: 500, y: 186, k: .74, h: 400 }, sponsors: { x: 480, y: 268, k: .86 } }
function page(id, tone, phone) {
  const H = PLACE[id]?.h || 620, t = TONES[tone], at = !phone && PLACE[id], s = phone ? { L: -430, R: 880, ph: true } : at ? { L: ((id === 'tips' ? 290 : -190) - at.x) / at.k, R: (1300 - at.x) / at.k } : { L: -230, R: 800 }, k = phone ? .445 : at ? at.k : 1
  // in: things that run in from the side of the text; low: the end of the picture
  const defs = `<defs><linearGradient id="${id}-a" gradientUnits="userSpaceOnUse" x1="${s.L}" x2="${s.L + (phone ? 1 : 90)}"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}-in" maskUnits="userSpaceOnUse" x="-1500" y="-1500" width="3000" height="3000"><path d="M-1500-1500h3000v3000h-3000z" fill="url(#${id}-a)"/></mask><linearGradient id="${id}-b" x2="0" y2="1"><stop offset="${phone ? .8 : .72}" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}-low" maskUnits="userSpaceOnUse" x="0" y="0" width="${phone ? 760 : W}" height="${phone ? 206 : H}"><path d="M0 0H${W}V${phone ? 206 : H}H0z" fill="url(#${id}-b)"/></mask></defs>`
  const body = S[id](t, s).replaceAll('url(#in)', `url(#${id}-in)`), used = body.includes('-in)') ? defs : defs.replace(/<linearGradient id="[\w]+-a"[\s\S]*?<\/mask>/, '')
  return svg(phone ? 760 : W, phone ? 206 : H, live(id + (phone ? '-p' : ''), used + `<g mask="url(#${id}-low)"><g transform="translate(${phone ? '380 126' : `${1280 + (at ? at.x : 500)} ${at ? at.y : 246}`}) scale(${k})">${body}</g></g>`))
}
for (const [id, [tone]] of Object.entries(PAGES)) for (const phone of [0, 1]) { const f = id + (phone ? '-phone' : ''); save(`brand/pages/${f}.svg`, page(id, tone, phone)) }
save('brand/home-hero.svg', svg(W, 960, live('home', `<g transform="translate(1280)">${homeHero(TONES.dark)}</g>`))); save('brand/home-hero-phone.svg', svg(760, 176, live('home-p', `<g transform="translate(380)">${homeHeroPhone(TONES.dark)}</g>`)))
for (const k in FOOT) for (const [dir, tone, bg] of [['brand', 'dark', '#11151E']]) save(`${dir}/footer-${k}.svg`, svg(W, 150, live('foot-' + k, `<g opacity=".5">${FOOT[k]({ ...TONES[tone], bg })}</g>`)))
const size = d => fs.readdirSync(d, { withFileTypes: true }).map(e => e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size).reduce((a, b) => a + b, 0)
console.log(Object.keys(PAGES).length, 'pages', Math.round(size(out + '/brand/pages') / 1024), 'KB')
