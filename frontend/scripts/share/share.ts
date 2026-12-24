// Draws the picture a chat shows for a link of ours (og:image), 1200 × 630, one per page:
//   CHROME_PATH=/path/to/chrome npm run share                            the site, into public/og/
//   CHROME_PATH=/path/to/chrome npm run share -- sms xdebug              those with a word in the path
//   CHROME_PATH=/path/to/chrome npm run share -- --docs=/path/to/docs    the docs, into docs/public/og/ of that copy
// No request leaves the machine.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { chromium } from 'playwright-core'
import { cards, type Card } from './pages.ts'
import { cardHtml, fit, H, HEAD, W } from './template.ts'

const args = process.argv.slice(2)
const docsDir = args.find(a => a.startsWith('--docs='))?.slice(7)
const out = docsDir ? join(docsDir, 'docs/public') : join(import.meta.dirname, '../../public')
const words = args.filter(a => !a.startsWith('--'))
// The docs keep a copy of the common picture for pages without one.
const all = cards().filter(c => docsDir ? c.site === 'docs' || c.kind === 'common' : c.site === 'site')
const todo = words.length ? all.filter(c => words.some(w => c.file.includes(w))) : all
if (!todo.length) throw new Error(`no page has ${words.join(' or ')} in its path`)

const LIMIT = 150 * 1024
const faults: string[] = []
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
try {
  const queue = [...todo]
  let heaviest = 0
  const worker = async () => {
    const page = await browser.newPage({ viewport: { width: W, height: H } })
    await page.setContent(HEAD)
    await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())))
    for (let c: Card | undefined; (c = queue.shift());) {
      const wrong = await page.evaluate(([html, run]) => { document.body.innerHTML = html!; return (0, eval)(`(${run})`)() as string[] }, [cardHtml(c), fit.toString()])
      wrong.forEach(w => faults.push(`${c!.file}: ${w}`))
      let quality = 90, image = await page.screenshot({ type: 'jpeg', quality })
      while (image.length > LIMIT && quality > 60) image = await page.screenshot({ type: 'jpeg', quality: quality -= 6 })
      if (image.length > LIMIT) faults.push(`${c.file}: ${Math.round(image.length / 1024)} KB`)
      heaviest = Math.max(heaviest, image.length)
      const to = join(out, c.file.replace(/^docs\//, ''))
      mkdirSync(dirname(to), { recursive: true })
      writeFileSync(to, image)
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, todo.length) }, worker))
  console.log(`${todo.length} pictures, the heaviest ${Math.round(heaviest / 1024)} KB`)
}
finally { await browser.close() }
if (faults.length) { console.error(faults.join('\n')); process.exitCode = 1 }
