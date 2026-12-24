// The pages of /features/html-pages (design #12111): three to edit, one that
// tries to get out of its frame, and a week of them to search. All were sent
// to Buggregator 2.23.0.

export type PageView = 'open' | 'feed'
export type ExampleId = 'report' | 'tests' | 'note'

export type PageExample = {
  id: ExampleId
  label: string
  html: string
  // What to notice, opened and in the feed.
  says: Record<PageView, string>
}

const REPORT = `<!doctype html>
<title>Stock at night: 2 of 5 run low</title>
<style>
  body { font: 15px/1.5 system-ui; margin: 28px; color: #1c2430 }
  h1 { font-size: 24px; margin: 0 }
  p { color: #5a6474; margin: 4px 0 18px }
  svg { width: 100%; height: 120px; display: block }
  rect { fill: #2f6f5e } .low rect { fill: #c2410c }
  table { width: 100%; border-collapse: collapse }
  td, th { text-align: left; padding: 7px 0; border-top: 1px solid #e3e7ec }
  .low td { font-weight: 600; color: #9a3412 }
  button { font: inherit; padding: 6px 12px; margin: 12px 0 }
</style>

<h1>Northwind, stock at night</h1>
<p>24 December, 02:00. Order today: stoneware mugs and the brass table lamp.</p>
<svg viewBox="0 0 500 120" preserveAspectRatio="xMinYMid" id="chart"></svg>
<button onclick="low = !low; draw()">Only what runs low</button>
<table id="list"></table>

<script>
  let low = false
  const stock = [['Stoneware mug', 14, 40], ['Brass table lamp', 3, 10],
    ['Beeswax candle', 210, 60], ['Linen napkin', 88, 50], ['Oak tray', 31, 20]]

  function draw() {
    const rows = stock.filter(([, n, min]) => !low || n < min)
    list.innerHTML = '<tr><th>Product<th>Left<th>Order at' + rows.map(([name, n, min]) =>
      \`<tr class="\${n < min ? 'low' : ''}"><td>\${name}<td>\${n}<td>\${min}\`).join('')
    chart.innerHTML = rows.map(([, n, min], i) => {
      const h = Math.min(110, n / min * 40)
      return \`<g class="\${n < min ? 'low' : ''}"><rect x="\${i * 100}" y="\${120 - h}" width="84" height="\${h}" rx="4"/></g>\`
    }).join('')
  }
  draw()
</script>
`

const TESTS = `<!doctype html>
<title>Checkout tests: 1 of 48 failed</title>
<style>
  body { font: 15px/1.5 system-ui; margin: 28px; color: #1c2430 }
  h1 { font-size: 24px; margin: 0 0 14px }
  .grid { display: grid; grid-template-columns: repeat(16, 1fr); gap: 5px }
  .grid i { aspect-ratio: 1; border-radius: 4px; background: #2f8f6b }
  .grid .bad { background: #c02a4b; outline: 3px solid #f3b6c4 }
  pre { background: #fdf0f3; color: #8a1836; padding: 14px; border-radius: 8px; white-space: pre-wrap }
</style>

<h1>47 passed, 1 failed</h1>
<div class="grid" id="grid"></div>
<h2>order-paid.spec.ts, line 31</h2>
<pre>Expected: order NW-20418 is paid
Received: payment_failed

The provider answered after 6.17 s,
the checkout had stopped waiting after 5.00 s.</pre>

<script>
  grid.innerHTML = '<i></i>'.repeat(48)
  grid.children[30].className = 'bad'
</script>
`

const NOTE = `<title>Import finished</title>
<h1>1,204 rows, 3 skipped</h1>
<p>Write anything you like here.</p>
`

export const PAGE_EXAMPLES: readonly PageExample[] = [
  {
    id: 'report',
    label: 'Night report',
    html: REPORT,
    says: {
      open: 'A page with its own style and its own script: the chart is drawn when the event opens, and the button works. Press it.',
      feed: 'In the feed no script runs, so a busy feed stays fast. The chart is missing here, the line with today’s order is not: put what matters into the markup.',
    },
  },
  {
    id: 'tests',
    label: 'Test run',
    html: TESTS,
    says: {
      open: '48 tests, one red, and the reason below. Any tool that can write a file can write this.',
      feed: 'The squares come from a script, so the feed leaves them out. The result and the reason are markup, so you read them without opening the page.',
    },
  },
  {
    id: 'note',
    label: 'Short note',
    html: NOTE,
    says: {
      open: 'Three lines are a page too. Write your own.',
      feed: 'Without a script the card and the page look the same.',
    },
  },
]

export const OWN_PAGE_SAYS: Record<PageView, string> = {
  open: 'Your page, as your colleagues would see it.',
  feed: 'Your page as a card in the feed: its markup and style, no scripts.',
}

/** Runs in the visitor's browser: its refusals are real. */
export const ESCAPE_PAGE = `<title>A page that tries to get out</title>
<style>
  body { font: 15px/1.5 system-ui; margin: 26px; color: #1c2430 }
  h1 { font-size: 22px; margin: 0 0 4px } h2 { font-size: 15px; margin: 20px 0 4px }
  p { margin: 6px 0; padding: 8px 12px; border-radius: 8px; background: #eef7f2 }
  p b { display: block } .no { background: #fdf0f3 } small { color: #48525f; overflow-wrap: anywhere }
</style>
<h1>A page that tries to get out</h1>
<h2>What it can do</h2><div id="can"></div>
<h2>What it tries, and what the browser says</h2><div id="cannot"></div>
<script>
  const row = (box, no, name, text) =>
    box.insertAdjacentHTML('beforeend', \`<p class="\${no}"><b>\${name}</b><small>\${text}</small></p>\`)

  row(can, '', 'Run a script', 'It is ' + new Date().toLocaleTimeString() + ' on your clock')

  const tries = {
    'Read the cookies': () => document.cookie,
    'Open the storage': () => localStorage.length,
    'Read the page around it': () => parent.document.title,
    'Take its address': () => parent.location.href,
  }
  for (const [name, attempt] of Object.entries(tries)) {
    try { attempt(); row(cannot, '', name, 'it worked') }
    catch (error) { row(cannot, 'no', name, error.name + ': refused') }
  }
</script>
`

/** The part of its script that tries: from `const tries` to the end, without the indent. */
export const ESCAPE_SCRIPT = ESCAPE_PAGE
  .slice(ESCAPE_PAGE.indexOf('  const tries'), ESCAPE_PAGE.lastIndexOf('</script>'))
  .trimEnd()
  .replace(/^ {2}/gm, '')

export type SentPage = { day: string, title: string, text: string }

export const WEEK_OF_PAGES: readonly SentPage[] = [
  { day: '20 Dec', title: 'Stock at night: all fine', text: 'Nothing to order.' },
  { day: '21 Dec', title: 'Checkout tests: 48 passed', text: 'All green in 3 min 12 s.' },
  { day: '21 Dec', title: 'Stock at night: 1 of 5 runs low', text: 'Order today: beeswax candles.' },
  { day: '22 Dec', title: 'Import finished', text: '1,204 products, 3 skipped: no price.' },
  { day: '23 Dec', title: 'Stock at night: all fine', text: 'The new linen napkins are in.' },
  { day: '24 Dec', title: 'Checkout tests: 1 of 48 failed', text: 'order-paid.spec.ts: order NW-20418 is payment_failed.' },
  { day: '24 Dec', title: 'Stock at night: 2 of 5 run low', text: 'Order today: stoneware mugs and the brass table lamp.' },
]

export const PAGE_QUERIES = ['lamp', 'order today', 'NW-20418', 'function'] as const
