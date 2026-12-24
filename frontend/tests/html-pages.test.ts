// Run: npm run test:html-pages (node --test). The frame, the answers and the
// search of /features/html-pages (#12185).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { ESCAPE_PAGE, ESCAPE_SCRIPT, PAGE_EXAMPLES, PAGE_QUERIES, WEEK_OF_PAGES } from '../app/data/html-pages-demo.ts'
import { answerPage, FRAME_SANDBOX, frameDocument, hasPicture, pageSizeText, pageText, pageTitle, withoutScripts } from '../app/shared/lib/html-pages/page.ts'
import { hitPieces, isFound, queryWords } from '../app/shared/lib/html-pages/search.ts'

const folder = new URL('../app/components/features/html-pages/', import.meta.url)
const parts = readdirSync(folder).map(name => [name, readFileSync(new URL(name, folder), 'utf8')] as const)

test('the frame never gets the origin of the site, and in the feed no scripts', () => {
  assert.equal(FRAME_SANDBOX.open, 'allow-scripts allow-popups allow-popups-to-escape-sandbox')
  assert.equal(FRAME_SANDBOX.feed, 'allow-popups allow-popups-to-escape-sandbox')
  const frames = parts.flatMap(([name, text]) => [...text.matchAll(/<iframe[^]*?\/>/g)].map(([tag]) => [name, tag] as const))
  assert.deepEqual(frames.map(([name]) => name), ['PageFrame.vue'])
  assert.match(frames[0]![1], /:sandbox="FRAME_SANDBOX\[view\]"/)
  for (const [name, text] of parts) assert.doesNotMatch(text, /allow-same-origin/, name)
})

test('the page asks nothing of the visitor’s machine', () => {
  // The Node.js sample of WaysToSend is text for the reader.
  for (const [name, text] of parts.filter(([n]) => n !== 'WaysToSend.vue')) {
    assert.doesNotMatch(text, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/, name)
  }
  for (const html of [ESCAPE_PAGE, ...PAGE_EXAMPLES.map(e => e.html)]) {
    assert.doesNotMatch(html, /https?:|fetch|src=|@import|url\(/)
  }
})

test('the server takes a page, refuses an empty one and one over 1 MB', () => {
  for (const { html } of PAGE_EXAMPLES) assert.deepEqual(answerPage(html), { status: 200, text: '{"status":true}' })
  assert.deepEqual(answerPage(' \n\t'), { status: 400, text: 'html: empty markup' })
  assert.equal(answerPage('x'.repeat(1024 * 1024)).status, 200)
  assert.deepEqual(answerPage('x'.repeat(1024 * 1024 + 1)), { status: 400, text: 'html: body over 1 MB' })
  // Bytes, not letters.
  assert.equal(answerPage('ж'.repeat(600_000)).status, 400)
})

test('up to 32 KB the feed has a picture', () => {
  assert.equal(hasPicture('x'.repeat(32 * 1024)), true)
  assert.equal(hasPicture('x'.repeat(32 * 1024 + 1)), false)
})

test('the title is the <title> in one line, 300 characters at most', () => {
  assert.equal(pageTitle(PAGE_EXAMPLES[0]!.html), 'Stock at night: 2 of 5 run low')
  assert.equal(pageTitle('<TITLE lang="en">\n Night\n  report </TITLE>'), 'Night report')
  assert.equal(pageTitle('<h1>No title</h1>'), 'HTML page')
  assert.equal(pageTitle('<title> </title>'), 'HTML page')
  assert.equal(pageTitle(`<title>${'🪔'.repeat(301)}</title>`), '🪔'.repeat(300))
})

test('the text of a page has no styles, scripts or tags', () => {
  assert.equal(pageText(PAGE_EXAMPLES[2]!.html), 'Import finished 1,204 rows, 3 skipped Write anything you like here.')
  assert.equal(pageText('<style>p{}</style><p>One</p>\n<script>two()</script><b>three</b>'), 'One three')
  assert.equal(pageText('word '.repeat(200)).length, 300)
})

test('the size is in bytes, then in KB', () => {
  assert.equal(pageSizeText(0), '0 bytes')
  assert.equal(pageSizeText(999), '999 bytes')
  assert.equal(pageSizeText(1550), '1.5 KB')
})

test('the doctype stays first, or the page is drawn in quirks mode', () => {
  assert.equal(frameDocument('<!doctype html>\n<p>x</p>'), '<!doctype html><base target="_blank">\n<p>x</p>')
  assert.equal(frameDocument('<p>x</p>'), '<base target="_blank"><p>x</p>')
})

test('the shown script is the one that runs', () => {
  assert.match(ESCAPE_SCRIPT, /^const tries = \{\n {2}'Read the cookies'/)
  assert.match(ESCAPE_SCRIPT, /\}$/)
  for (const line of ESCAPE_SCRIPT.split('\n')) assert.ok(ESCAPE_PAGE.includes(line), line)
})

const found = (query: string) => WEEK_OF_PAGES.filter(p => isFound(p, queryWords(query))).length

test('search: every word, any order, any case, title or text', () => {
  // The counts of 2.23.0 for the same seven pages (#12111).
  assert.deepEqual(PAGE_QUERIES.map(found), [1, 2, 1, 0])
  assert.equal(found('NIGHT low'), 2)
  assert.equal(found('low NIGHT'), 2)
  assert.equal(found(''), 7)
  assert.equal(found('lamp napkins'), 0)
})

test('found words are marked, and the text stays whole', () => {
  assert.deepEqual(hitPieces('Order today: lamp', ['today', 'order']), [
    { text: 'Order', isHit: true }, { text: ' ', isHit: false }, { text: 'today', isHit: true }, { text: ': lamp', isHit: false },
  ])
  assert.deepEqual(hitPieces('1 (one)', ['(']).map(p => p.text), ['1 ', '(', 'one)'])
  assert.deepEqual(hitPieces('lamp', []), [{ text: 'lamp', isHit: false }])
})

// A real parser and a real sandbox: only a browser has them.
const browserPath = process.env.CHROMIUM_PATH || chromium.executablePath()

test('in a browser: the feed page has no scripts and no on… attributes, the frame cannot get out', { skip: !existsSync(browserPath) && 'no Chromium here' }, async () => {
  const browser = await chromium.launch({ executablePath: browserPath })
  try {
    const page = await browser.newPage()
    await page.route('http://site.test/', route => route.fulfill({ contentType: 'text/html', body: '<title>the site</title>' }))
    await page.goto('http://site.test/')
    await page.evaluate(() => { document.cookie = 'secret=1' })

    const strip = (html: string) => page.evaluate(`(${withoutScripts})(${JSON.stringify(html)})`) as Promise<string>
    const dirty = '<p ONCLICK="a()" onpointerenter=b() class=on>x</p><svg onload=c()><script>d()</script></svg><SCRIPT src=e.js></SCRIPT><img src=x onerror="f()">'
    for (const html of [dirty, ...PAGE_EXAMPLES.map(e => e.html)]) {
      const clean = await strip(html)
      assert.doesNotMatch(clean, /<script|\son\w+\s*=/i)
    }
    assert.match(await strip(dirty), /<p class="on">x<\/p>/)

    const drawn = async (html: string, sandbox: string) => {
      await page.evaluate(([doc, box]) => new Promise((done) => {
        const frame = document.createElement('iframe')
        frame.setAttribute('sandbox', box!)
        frame.srcdoc = doc!
        frame.onload = done
        document.body.replaceChildren(frame)
      }), [frameDocument(html), sandbox])
      return page.frames()[1]!
    }
    const escape = await drawn(ESCAPE_PAGE, FRAME_SANDBOX.open)
    assert.equal(await escape.locator('#can p').count(), 1)
    assert.deepEqual(await escape.locator('#cannot small').allTextContents(), Array(4).fill('SecurityError: refused'))
    assert.equal(await (await drawn(PAGE_EXAMPLES[0]!.html, FRAME_SANDBOX.open)).locator('#chart rect').count(), 5)
  }
  finally {
    await browser.close()
  }
})
