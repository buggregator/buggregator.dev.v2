// What every share picture says. Path, name, one promise, drawing. Add a page here, nothing else.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { FEATURE_PAGES, type FeatureId } from '../../app/data/features.ts'
import { splitFrontmatter } from '../../server/lib/tips.ts'

export type Card = {
  // The page: '/features/sms', or '/config/smtp.html' of the docs. null: the common picture.
  path: string | null
  site: 'site' | 'docs'
  // Under the output folder.
  file: string
  kind: 'home' | 'feature' | 'plain' | 'tip' | 'docs' | 'common'
  title: string
  promise?: string
  // Next to the logo: Tips / Mail
  where?: string[]
  // A key of S in scripts/brand/scenes.cjs, or 'code' (the rows of the book), 'home'.
  drawing: string
  tone: 'dark' | 'blue' | 'light'
  code?: { lang: string, text: string }
}

const root = join(import.meta.dirname, '../..')

// One short promise from the text of each page. At most about 52 characters: two lines.
const PROMISES: Record<FeatureId, string> = {
  sentry: 'Sentry SDK errors on your own machine',
  opentelemetry: 'Traces, logs and metrics on your own machine',
  traces: 'Find the slow request, then the slow span',
  requestTimeline: 'Everything one request did, on one scale',
  csp: 'See what your policy breaks before a customer does',
  profiler: 'Find the slow function, then compare two runs',
  inspector: 'The time and the memory of every run',
  metrics: 'Every metric of every service, on one wall',
  xdebug: 'Pause PHP and step through code in your browser',
  httpDumps: 'Catch a webhook once, then replay the request',
  proxy: 'See every API call your app makes',
  mock: 'Fake the API you’re waiting for',
  plugins: 'Any test run or webhook as a card you can read',
  email: 'See every email your app sends',
  sms: 'See your SMS on a phone before a customer does',
  broadcast: 'See the channel and payload of every broadcast',
  dumps: 'ray(), dump() and dd() in one local window',
  htmlPages: 'Send your own HTML, see a real page',
  logs: 'Every log of every service, in one stream',
  queues: 'How long every job waited, and how long the job ran',
  cron: 'See what your cron jobs did last night',
  feedFilters: 'One server for the team, only your events in the feed',
  jetbrains: 'Dumps, errors, mails and logs next to your code',
  teams: 'One server, and the whole team sees the same error',
  llm: 'See what your AI bot did, not only what the bot said',
  mcp: 'Your AI assistant reads errors, logs and traces',
  testing: 'Wait for an email, SMS or webhook in your test',
  webhooks: 'Every new event as JSON to your endpoint',
}
// The menu says more than fits.
const NAMES: Partial<Record<FeatureId, string>> = { dumps: 'Dumps', teams: 'For your team' }
// Neighbours in the menu differ in ground too. Light is for the docs.
const BLUE = new Set<FeatureId>(['opentelemetry', 'inspector', 'proxy', 'cron', 'broadcast', 'mcp', 'webhooks', 'sms', 'htmlPages'])

const slug = (path: string) => path.split('/').pop()!

function features(): Card[] {
  return (Object.keys(FEATURE_PAGES) as FeatureId[]).map(id => ({
    path: FEATURE_PAGES[id].to, site: 'site', file: `og/features/${slug(FEATURE_PAGES[id].to)}.jpg`, kind: 'feature',
    title: NAMES[id] ?? FEATURE_PAGES[id].label, promise: PROMISES[id], drawing: id, tone: BLUE.has(id) ? 'blue' : 'dark',
  }))
}

// The first block of code that is about the tip: starting Buggregator is the same everywhere.
function tellingCode(body: string): Card['code'] {
  const blocks = [...body.matchAll(/^[ \t]*```([^\n]*)\n([\s\S]*?)^[ \t]*```/gm)].map(m => ({ lang: m[1]!.trim().split(/\s+/)[0] ?? '', text: m[2]!.replace(/\n$/, '') }))
  const own = blocks.filter(b => !/docker run|ghcr\.io\/buggregator|githubusercontent\.com\/buggregator/.test(b.text))
  // One long command fills the picture badly: a block of a few lines goes first.
  return own.slice(0, 3).find(b => b.text.split('\n').length > 2) ?? own[0] ?? blocks[0]
}

function articles(dir: 'tips' | 'cases', label: string): Card[] {
  return readdirSync(join(root, 'content', dir)).filter(f => f.endsWith('.md')).sort().map((f) => {
    const { data, body } = splitFrontmatter(readFileSync(join(root, 'content', dir, f), 'utf8')), name = f.replace(/\.md$/, '')
    return { path: `/${dir}/${name}`, site: 'site', file: `og/${dir}/${name}.jpg`, kind: 'tip', title: String(data.title), where: [label, ...(data.feature ? [String(data.feature)] : [])], drawing: '', tone: 'dark', code: tellingCode(body) }
  })
}

type DocsPage = { path: string, title: string, sub?: string, section?: string }
// Made by docs-list.ts from the docs repository.
const docsPages = JSON.parse(readFileSync(join(import.meta.dirname, 'docs.json'), 'utf8')) as DocsPage[]
// A page of the docs has the drawing of its feature; the rest have the rows of the book.
const DOCS_DRAWING: Record<string, string> = {
  'config/sentry': 'sentry', 'config/opentelemetry': 'opentelemetry', 'config/traces': 'traces', 'config/request-timeline': 'requestTimeline', 'config/csp': 'csp',
  'config/xhprof': 'profiler', 'config/sentry-profiles': 'profiler', 'config/inspector': 'inspector', 'config/xdebug': 'xdebug', 'config/xdebug-trace': 'xdebug',
  'config/http-dumps': 'httpDumps', 'config/http-proxy': 'proxy', 'config/mock-server': 'mock', 'config/mock-templates': 'mock', 'config/smtp': 'email', 'config/smtp-mock-rules': 'email',
  'config/sms': 'sms', 'config/broadcast': 'broadcast', 'config/var-dumper': 'dumps', 'config/ray': 'dumps', 'config/html': 'htmlPages', 'config/logs': 'logs', 'config/monolog': 'logs',
  'config/queues': 'queues', 'config/crons': 'cron', 'config/feed-filters': 'feedFilters', 'config/phpstorm-plugin': 'jetbrains', 'config/projects': 'teams', 'config/llm-inspector': 'llm',
  'config/mcp': 'mcp', 'llm': 'mcp', 'agent-setup': 'mcp', 'guides/testing': 'testing', 'guides/ci': 'testing', 'config/webhooks': 'webhooks',
}
function docs(): Card[] {
  return docsPages.map((p) => {
    const id = p.path.replace(/^\/|\.html$/g, '') || 'index'
    return { path: p.path, site: 'docs', file: `docs/og/${id}.jpg`, kind: 'docs', title: p.title, promise: p.sub, where: ['Docs', ...(p.section ? [p.section] : [])], drawing: DOCS_DRAWING[id] ?? 'code', tone: 'light' }
  })
}

export function cards(): Card[] {
  return [
    { path: '/', site: 'site', file: 'og/home.jpg', kind: 'home', title: 'One binary. One command.', promise: 'Start debugging.', drawing: 'home', tone: 'dark' },
    ...features(),
    { path: '/tips', site: 'site', file: 'og/tips.jpg', kind: 'plain', title: 'Local debugging tips', promise: 'One task each: the answer first, then the steps', drawing: 'tips', tone: 'dark' },
    { path: '/cases', site: 'site', file: 'og/cases.jpg', kind: 'plain', title: 'Debugging cases', promise: 'One real problem each, from the report to the cause', drawing: 'code', tone: 'dark' },
    { path: '/sponsors', site: 'site', file: 'og/sponsors.jpg', kind: 'plain', title: 'Support Buggregator', promise: 'Buggregator is free. Sponsors help fund new features', drawing: 'sponsors', tone: 'dark' },
    ...articles('tips', 'Tips'),
    ...articles('cases', 'Cases'),
    ...docs(),
    { path: null, site: 'site', file: 'og/common.jpg', kind: 'common', title: '', promise: 'Free, open-source debugging server', drawing: 'code', tone: 'dark' },
  ]
}
