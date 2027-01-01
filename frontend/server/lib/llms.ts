// /llms.txt: the pages of the site for AI assistants (llmstxt.org). Pure
// functions only, so `node --test` can run them. A new tip or case comes in by
// itself; a new feature page needs its line in FEATURES.
import { FEATURE_PAGES, type FeatureId } from '../../app/data/features.ts'
import { TIP_FEATURES } from './tips.ts'

const SUMMARY = 'Free, open-source debugging server in one binary: exceptions, dumps, emails, HTTP calls, LLM calls, profiling and logs from your app in one real-time UI, and over MCP for AI agents. One command installs it: no Docker, no PHP, no Node.js, nothing to configure. AI agents: follow https://docs.buggregator.dev/agent-setup.md'

const DOCS = `- [Documentation index for LLMs](https://docs.buggregator.dev/llms.txt): every docs page with a short description
- [Getting started](https://docs.buggregator.dev/getting-started.md)`

// In the order of the file; the address comes from FEATURE_PAGES.
const FEATURES: Record<FeatureId, { title: string, about?: string }> = {
  sentry: { title: 'Sentry: errors, traces, logs and metrics', about: 'keep the Sentry SDK, change the DSN; the error with its code, breadcrumbs, user feedback and trace, grouped by type and message' },
  opentelemetry: { title: 'OpenTelemetry (OTLP)', about: 'point an OpenTelemetry SDK or Collector at it, no code to change; traces, logs and metrics over gRPC on 4317 and HTTP on 4318 or 8000, without TLS' },
  traces: { title: 'Traces (OpenTelemetry, Sentry)', about: 'every request of every service in one list, the waterfall, call graph, sequence and flame graph of each, self time of every span' },
  email: { title: 'Email testing (SMTP)' },
  profiler: { title: 'Profiler (XHProf)' },
  inspector: { title: 'Inspector', about: 'duration, result and memory peak of every request, command and job from the Inspector SDK for Laravel and PHP; projects through the URL' },
  proxy: { title: 'HTTP proxy' },
  sms: { title: 'SMS testing', about: 'a local gateway for 42 providers; shows the text on an iPhone and Android screen, counts parts, finds the one-time code; tests can wait for an SMS' },
  metrics: { title: 'Metrics (OpenTelemetry, Sentry)', about: 'a chart for every counter, gauge and distribution, split by any attribute' },
  requestTimeline: { title: 'Request timeline' },
  csp: { title: 'CSP reports' },
  broadcast: { title: 'Broadcast events (Pusher, Reverb)' },
  mock: { title: 'Mock server' },
  plugins: { title: 'Plugins (Lua)', about: 'test runs (JUnit XML) and linter reports (Checkstyle XML, SARIF, ESLint) as one card each; ready plugins for Stripe, Grafana and GitHub Actions; any other JSON or XML with a short Lua file, by hand or by an AI agent over MCP; a TCP port of its own for syslog, SMPP or a device; since 2.24.0' },
  xdebug: { title: 'Xdebug proxy' },
  logs: { title: 'Logs', about: 'Monolog, Sentry and OpenTelemetry logs in one stream; search in messages and data, six levels for all senders, lines per minute, all lines of one request' },
  httpDumps: { title: 'HTTP dumps' },
  dumps: { title: 'Dumps (Ray, VarDumper)' },
  htmlPages: { title: 'HTML pages' },
  queues: { title: 'Queue jobs' },
  cron: { title: 'Cron monitoring' },
  feedFilters: { title: 'Feed filters' },
  teams: { title: 'Buggregator for a team', about: 'one shared server: a project per app, single sign-on with a list of who may enter, audit log, Prometheus, Helm chart for Kubernetes, what a restart keeps' },
  llm: { title: 'LLM calls', about: 'every call to OpenAI, Anthropic, Gemini or Ollama, the calls of one chat together, with prompts, tools, errors, tokens and an estimated cost' },
  mcp: { title: 'MCP server and REST API', about: 'AI assistants (Claude Code, Codex, Cursor) read errors, logs, traces, mail, HTTP calls, dumps, profiles and Xdebug sessions, read-only if you want; REST API for tests and scripts' },
  webhooks: { title: 'Webhooks', about: 'every new event as JSON to an n8n workflow, a script or your own service, chosen by event type; three tries on a 5xx or no answer, a queue and a certificate rule per address' },
  testing: { title: 'Testing API', about: 'end-to-end tests wait for an SMS, a mail or a webhook and check that the app reported no errors; clients for TypeScript (npm: @buggregator/testing), PHP and Go, or plain curl' },
  jetbrains: { title: 'JetBrains plugin', about: 'the Buggregator UI in a panel of PhpStorm, IntelliJ IDEA, WebStorm and other JetBrains IDEs, from your server or from Trap' },
}

type LlmsPages = {
  /** Address of the site, without a trailing slash. */
  site: string
  tipCount: number
  cases: { slug: string, title: string, description: string }[]
}

function link(title: string, url: string, about?: string): string {
  return `- [${title}](${url})${about ? `: ${about}` : ''}`
}

export function llmsText({ site, tipCount, cases }: LlmsPages): string {
  const features = (Object.keys(FEATURES) as FeatureId[])
    .map(id => link(FEATURES[id].title, site + FEATURE_PAGES[id].to, FEATURES[id].about))
  const tips = link('Tips', `${site}/tips`, `${tipCount} short how-tos with code to copy, by topic: ${TIP_FEATURES.join(', ')}`)
  const casePages = cases.map(c => link(c.title, `${site}/cases/${c.slug}`, c.description))
  return `# Buggregator

> ${SUMMARY}

## Docs
${DOCS}

## Features
${features.join('\n')}

## Tips
${tips}

## Cases
${[link('All cases', `${site}/cases`), ...casePages].join('\n')}
`
}
