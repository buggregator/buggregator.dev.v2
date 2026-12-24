// Draws the home page og:image / twitter:image: public/og/home.jpg, 1200×630.
// The first screen in short: the echo of the braces (scripts/brand/scenes.cjs), the beetle, the headline.
// Run after changing the picture or the words, and commit the image:
//   CHROME_PATH=/path/to/chrome node scripts/home-og-image.ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const { homeShare, TONES } = createRequire(import.meta.url)('./brand/scenes.cjs')
const root = join(import.meta.dirname, '..')
const out = join(root, 'public/og/home.jpg')
const data = (f: string, type: string) => `data:${type};base64,${readFileSync(join(root, 'public', f)).toString('base64')}`
const font = (f: string) => data(`fonts/${f}`, 'font/woff2')
const logo = `data:image/svg+xml;base64,${readFileSync(join(root, 'app/assets/img/logo.svg')).toString('base64')}`

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'DM Sans'; font-weight: 700; src: url(${font('DMSans-Bold.woff2')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #0c0e14; color: #fff; font-family: 'DM Sans'; position: relative; overflow: hidden; }
.pattern svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.mark { position: absolute; left: 50%; bottom: 74px; height: 46px; transform: translateX(-50%); }
h1 { position: absolute; left: 260px; top: 194px; width: 680px; text-align: center; text-wrap: balance; font-weight: 700; font-size: 66px; line-height: 1; letter-spacing: -0.048em; }
h1 span { display: block; color: #93c5fd; }
</style></head><body>
<div class="pattern"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-600 0 1200 630">${homeShare(TONES.dark)}</svg></div>
<img class="mark" src="${logo}" alt="">
<h1>Errors, dumps, emails and logs from your app. <span>In one window.</span></h1>
</body></html>`

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: out, type: 'jpeg', quality: 82 })
await browser.close()
console.log(`wrote ${out}`)
