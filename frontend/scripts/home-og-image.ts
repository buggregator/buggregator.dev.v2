// Draws the home page og:image / twitter:image: public/og/home.jpg, 1200×630.
// «Lines of code» of the brand book (scripts/brand/brand.cjs), the headline of the page on the left.
// Run after changing the picture or the words, and commit the image:
//   CHROME_PATH=/path/to/chrome node scripts/home-og-image.ts
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const { background } = createRequire(import.meta.url)('./brand/brand.cjs')
const root = join(import.meta.dirname, '..')
const out = join(root, 'public/og/home.jpg')
const data = (f: string, type: string) => `data:${type};base64,${readFileSync(join(root, 'public', f)).toString('base64')}`
const font = (f: string) => data(`fonts/${f}`, 'font/woff2')
const logo = `data:image/svg+xml;base64,${readFileSync(join(root, 'app/assets/img/logo.svg')).toString('base64')}`

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'DM Sans'; font-weight: 700; src: url(${font('DMSans-Bold.woff2')}); }
@font-face { font-family: 'JetBrains Mono'; font-weight: 400; src: url(${font('JetBrainsMono-Regular.woff2')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #0c0e14; color: #fff; font-family: 'DM Sans'; position: relative; overflow: hidden; }
.pattern svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.mark { position: absolute; left: 64px; top: 56px; height: 44px; }
h1 { position: absolute; left: 64px; top: 176px; width: 660px; font-weight: 700; font-size: 72px; line-height: 1; letter-spacing: -0.048em; }
h1 span { display: block; color: #93c5fd; }
p { position: absolute; left: 64px; bottom: 56px; font: 400 24px 'JetBrains Mono'; color: #c1cde2; }
</style></head><body>
<div class="pattern">${background({ w: 1200, h: 630, mode: 'code', tone: 'dark', x: 0.8, y: 0.5, size: 0.24, free: 'left', edge: 0.56, seed: 17 })}</div>
<img class="mark" src="${logo}" alt="">
<h1>Errors, dumps, emails and logs from your app. <span>In one window.</span></h1>
<p>buggregator.dev</p>
</body></html>`

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: out, type: 'jpeg', quality: 82 })
await browser.close()
console.log(`wrote ${out}`)
