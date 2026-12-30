import type { CodeLang } from '../shared/lib/code/code-pieces.ts'
import type { CodeTab } from '../components/features/page/CodeTabs.vue'
import captured from './mocks/plugins-feature.json' with { type: 'json' }

// What /features/plugins shows (#14491). The cards are those server 2.24.0 made:
// the ready plugin `reports` with the example reports of the server
// repository, and three plugins of the docs (/config/plugins, /plugins/webhooks,
// /plugins/device-protocol) with the data printed there.

export type CardLabel = { text: string, color?: string }
export type CardBlock = { title?: string } & (
  | { type: 'keyvalue', items: { key: string, value: string }[] }
  | { type: 'table', columns: string[], rows: string[][] }
  | { type: 'code', code: string, language?: string }
)
export type PluginCard = { plugin: string, title: string, labels: CardLabel[], blocks: CardBlock[] }
export type CardPart = 'title' | 'labels' | CardBlock['type']

const cards = captured.cards as Record<keyof typeof captured.cards, PluginCard>
export const { sources: PLUGIN_SOURCES, order: ORDER_JSON, pipeline: PIPELINE_JSON } = captured

// ── The hero: a run, its report, its card ──

export type RunId = 'phpunit' | 'phpstan'
export type Run = {
  value: RunId
  label: string
  command: string
  // The first lines of what the tool wrote.
  report: string
  lang: CodeLang
  card: PluginCard
}

export const RUNS: Run[] = [
  {
    value: 'phpunit',
    label: 'PHPUnit',
    command: '$ vendor/bin/phpunit --log-junit report.xml\n$ curl --data-binary @report.xml http://127.0.0.1:8000/reports/shop',
    report: `<testcase name="testDiscountIsInPercent"
  file="/app/tests/CartTest.php" line="29"
  class="Shop\\Tests\\CartTest"
  classname="Shop.Tests.CartTest"
  assertions="1" time="0.000240">
  <failure type="PHPUnit\\Framework\\Expecta…
Shop\\Tests\\CartTest::testDiscountIsInPerc…
A discount of 10 means 10 percent
Failed asserting that 490 is identical to 450.

/app/tests/CartTest.php:33</failure>
</testcase>
<testcase name="testNames"
  file="/app/tests/CartTest.php" line="36"
  class="Shop\\Tests\\CartTest"
  classname="Shop.Tests.CartTest"
  assertions="0" time="0.000197">
  <error type="TypeError">Shop\\Tests\\Car…`,
    lang: 'xml',
    card: cards.phpunit,
  },
  {
    value: 'phpstan',
    label: 'PHPStan',
    command: `$ vendor/bin/phpstan analyse src --no-progress --error-format=checkstyle \\
  | curl --data-binary @- http://127.0.0.1:8000/reports/shop`,
    report: `<?xml version="1.0" encoding="UTF-8"?>
<checkstyle>
<file name="src/Cart.php">
  <error line="7" column="1" severity="error"
    message="Property Shop\\Cart::$items type ha…
  <error line="28" column="1" severity="error"
    message="Method Shop\\Cart::names() should r…`,
    lang: 'xml',
    card: cards.phpstan,
  },
]

// ── A plugin beside its card ──

// A part goes by its name in the plugin. `code`, `request`: words of the first and
// the last line of it in the plugin and in the request.
export type PluginPart = {
  value: string
  label: string
  question: string
  code: [from: string, to: string]
  request: string
  card?: CardPart
}

const MINE = 'Which requests are mine?'
const SHOW = 'What to show?'
export const ORDER_CARD = cards.orders
export const ORDER_REQUEST = `POST /webhooks/orders\n\n${ORDER_JSON}`
export const ORDER_PARTS: PluginPart[] = [
  { value: 'takes', label: 'takes', question: MINE, code: ['takes = {', '},'], request: 'POST /webhooks' },
  { value: 'title', label: 'title', question: SHOW, code: ['title = "Order #"', ''], request: '"id": 1042', card: 'title' },
  { value: 'labels', label: 'labels', question: SHOW, code: ['labels = {', ''], request: '"event"', card: 'labels' },
  { value: 'keyvalue', label: 'keyvalue', question: SHOW, code: ['type = "keyvalue"', '} },'], request: '"customer"', card: 'keyvalue' },
  { value: 'table', label: 'table', question: SHOW, code: ['type = "table"', ''], request: '"items"', card: 'table' },
]

export type LitLine = { text: string, isLit?: boolean }
/** The lines of `text`; lit is the one with `from`, or all up to the line that is `to`. */
export function litLines(text: string, from: string, to = ''): LitLine[] {
  const lines = text.split('\n')
  const first = lines.findIndex(l => l.includes(from))
  const last = !to ? first : lines.findIndex((l, i) => i > first && l.trim() === to)
  return lines.map((line, i) => ({ text: line, isLit: first >= 0 && i >= first && i <= last }))
}

// ── An agent writes one ──

/** The sentence of the app's window «Make a card» (plugin-words.ts). */
export const AGENT_SENTENCE = `Look at the request ${captured.caught} (POST /webhooks/gitlab) in Buggregator and write a Lua plugin that turns it into a readable card. Try the plugin on this request first and show me the card. Then save it as "gitlab".`

export type AgentStepId = 'catch' | 'make' | 'next'
export const AGENT_STEPS: { id: AgentStepId, title: string, text: string }[] = [
  { id: 'catch', title: 'Catch one request', text: 'Point the webhook at port 8000. Any path will do.' },
  { id: 'make', title: 'Press Make a card', text: 'Copy the sentence it gives you and hand it to your agent.' },
  { id: 'next', title: 'The next one is a card', text: 'The request you started from stays as it was.' },
]
export const AGENT_WORDS: CodeTab[] = [
  { id: 'words', label: 'Say it your way', lang: 'text', code: 'Look at the last request to /webhooks/orders in Buggregator and write a plugin that shows the order number, the customer and the items.' },
  { id: 'claude', label: 'Claude Code', code: '$ claude mcp add --transport http buggregator http://localhost:8000/mcp' },
  { id: 'docs', label: 'Without MCP, give it this', lang: 'text', code: 'Read https://docs.buggregator.dev/plugins/for-agents.md and write a Buggregator plugin for <what sends the data>.' },
]
export const PIPELINE_CARD = cards.gitlab

// ── A port of its own ──

export const TRACKER_CARD = cards.tracker
export const TRACKER_BYTES: { hex: string, name: string, value: string }[] = [
  { hex: '00 0d', name: 'length', value: '13' },
  { hex: '00 00 10 e1', name: 'device', value: '4321' },
  { hex: '57', name: 'battery', value: '87 %' },
  { hex: '00 50 28 78', name: 'latitude', value: '52.53240' },
  { hex: '00 14 78 b4', name: 'longitude', value: '13.41620' },
]

// ── The guides of the docs, by task ──

const DOCS = 'https://docs.buggregator.dev'
export const PLUGIN_GUIDES: { title: string, text: string, href: string }[] = [
  { title: 'The night job', text: 'How a cron job, a migration or a deploy ended, with the end of its output.', href: `${DOCS}/plugins/job-result.html` },
  { title: 'The agent’s report', text: 'What your AI agent changed, what it checked and where it waits for you.', href: `${DOCS}/plugins/agent-report.html` },
  { title: 'Semgrep and Trivy', text: 'What the security scan found, the worst first.', href: `${DOCS}/plugins/security-scanners.html` },
  { title: 'Test coverage', text: 'The least covered file first, with the lines no test ran.', href: `${DOCS}/plugins/coverage.html` },
  { title: 'k6 load test', text: 'Did the app keep its limits? Speed, failures and each limit.', href: `${DOCS}/plugins/load-test.html` },
  { title: 'Telegram bot', text: 'See each message to your bot, and answer it before the bot is ready.', href: `${DOCS}/plugins/telegram.html` },
]

// ── The commands of the tools, as the docs give them ──

const TO_SHOP = '$ curl --data-binary @report.xml http://127.0.0.1:8000/reports/shop'
const PIPE_TO_SHOP = '  | curl --data-binary @- http://127.0.0.1:8000/reports/shop'
export const TEST_COMMANDS: CodeTab[] = [
  { id: 'phpunit', label: 'PHPUnit', code: `$ vendor/bin/phpunit --log-junit report.xml\n${TO_SHOP}` },
  { id: 'pytest', label: 'pytest', code: `$ pytest --junitxml=report.xml\n${TO_SHOP}` },
  { id: 'vitest', label: 'Vitest', code: `$ npx vitest run --reporter=junit --outputFile=report.xml\n${TO_SHOP}` },
]
export const TOOL_COMMANDS: CodeTab[] = [
  ...TEST_COMMANDS,
  { id: 'go', label: 'Go', code: `$ go run gotest.tools/gotestsum@latest --junitfile report.xml\n${TO_SHOP}` },
  { id: 'phpstan', label: 'PHPStan', code: `$ vendor/bin/phpstan analyse src --no-progress --error-format=checkstyle \\\n${PIPE_TO_SHOP}` },
  { id: 'eslint', label: 'ESLint', code: '$ npx eslint -f json . | curl --json @- http://127.0.0.1:8000/reports/eslint' },
]
/** What to know about the command of a tool: which plugin takes it, and its path. */
export const toolNote = (id: string) => id === 'eslint'
  ? 'ESLint has a ready plugin of its own: turn on `eslint`, and send to exactly `/reports/eslint`.'
  : 'Turn on the ready plugin `reports`. `shop` is a name of your own, it becomes a label on the card.'
