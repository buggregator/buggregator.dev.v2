import type { FeatureId } from '~/data/features'

// The line under the h1 of a feature page: what Buggregator is, in one or two
// plain sentences, for a reader (or an AI search) who lands on that page first
// (#13606). `code` in backticks. FeatureIntro draws it.
export const FEATURE_LINES: Record<FeatureId, string> = {
  sentry: 'Buggregator is a free, open-source server for your Sentry SDK on your own machine. No Sentry account, no self-hosted Sentry.',
  opentelemetry: 'Buggregator is a free, open-source server for OpenTelemetry on your own machine. OTLP comes in over gRPC or HTTP.',
  traces: 'Buggregator runs a free, open-source trace viewer on your machine with waterfall and flame graphs.',
  csp: 'Buggregator catches CSP violations locally: a free, open-source server for `report-uri` and `report-to`.',
  requestTimeline: 'Buggregator is free, open source and runs on your machine. It draws each request on one timeline and marks N+1 queries.',
  profiler: 'Profile PHP locally with XHProf or Sentry Excimer using Buggregator’s free, open-source server.',
  inspector: 'Buggregator is a free, open-source local server for the Inspector.dev PHP and Laravel SDK.',
  metrics: 'Collect counters, gauges and distributions on your own machine in Buggregator, free and open source.',
  xdebug: 'Buggregator is a free, open-source Xdebug proxy and trace viewer that runs on your own machine.',
  httpDumps: 'Buggregator is a free, open-source server on your machine that keeps every webhook and HTTP request you send to it.',
  proxy: 'Buggregator is a free, open-source HTTP and HTTPS proxy for your own machine, on port 8080.',
  mock: 'Spin up a free, open-source mock API on your machine with Buggregator, from rules or an OpenAPI spec.',
  plugins: 'Buggregator is a free, open-source server on your machine. Its plugins turn test reports, webhooks and other JSON into readable cards.',
  email: 'Run a free, open-source SMTP server on your machine: Buggregator catches outgoing mail without sending it.',
  sms: 'Buggregator turns your machine into a free, open-source fake SMS gateway for 42 providers.',
  broadcast: 'Watch realtime broadcast events on your own machine in Buggregator, a free, open-source server.',
  dumps: 'Inspect `ray()`, `dump()` and `dd()` locally in Buggregator, a free, open-source viewer with no Ray license.',
  htmlPages: 'Render HTML previews locally in Buggregator, a free, open-source server that sandboxes each page.',
  logs: 'Keep development logs on your own machine in Buggregator, a free, open-source log viewer.',
  queues: 'Buggregator is a free, open-source server on your machine. It reads your Laravel queue jobs from Sentry traces.',
  cron: 'Buggregator monitors cron jobs locally: a free, open-source server for Sentry check-ins and pings.',
  feedFilters: 'Filter live debug events by host, env, user or tag in Buggregator: free, open source, self-hosted.',
  jetbrains: 'The Buggregator server is free and open source. The JetBrains plugin has a paid part, with a 30-day trial.',
  teams: 'Buggregator is free and open source, and you host it yourself: on one server or in Kubernetes with Helm.',
  llm: 'Buggregator is free, open source and runs on your own machine. It shows the calls your AI agent makes to a model.',
  mcp: 'Connect AI coding agents to Buggregator’s local MCP server and REST API, free and open source.',
  testing: 'In CI or on your machine, Buggregator runs a free, open-source HTTP testing API beside your tests.',
  webhooks: 'Add outgoing JSON webhooks with retries to Buggregator, a free, open-source server on your machine.',
}
