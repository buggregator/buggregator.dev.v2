// The grounds of the three first screens of #14244: node scripts/brand/hero-agents.cjs
// Quiet rows without the orange one: that beetle sits on the picture itself.
const fs = require('fs'), path = require('path'), { motif, svg, TONES } = require('./brand.cjs'), { homeHero, homeHeroPhone } = require('./scenes.cjs')
const save = (f, w, h, body) => fs.writeFileSync(path.join(__dirname, '../../public/brand', f + '.svg'), svg(w, h, body, `width="${w}" height="${h}"`))
const rows = (tone, o) => motif({ mode: 'code', tone, w: 2560, h: 1000, hot: false, seed: 7, size: .128, ...o })
for (const tone of ['dark', 'light']) save(`hero-a-${tone}`, 2560, 1000, rows(tone, { x: .75, y: .3, free: 'left', edge: .46, power: tone === 'dark' ? .46 : .34 }))
save('hero-c', 2560, 1000, rows('blue', { x: .7, y: .95, free: 'top', edge: .56, power: .4 }))
save('home-hero-light', 2560, 1060, `<g transform="translate(1280)">${homeHero(TONES.light)}</g>`)
save('home-hero-light-phone', 760, 190, `<g transform="translate(380)">${homeHeroPhone(TONES.light)}</g>`)
