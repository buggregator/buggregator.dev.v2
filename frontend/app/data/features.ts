import type { FeatureIconName } from '~/data/feature-icons'

// The feature pages of the site. They are English only
// (defineI18nRoute(false)): the path has no locale prefix in any locale.
export type FeatureId =
  | 'sentry' | 'opentelemetry' | 'traces' | 'csp' | 'profiler' | 'inspector' | 'metrics' | 'xdebug'
  | 'httpDumps' | 'proxy' | 'mock'
  | 'email' | 'sms' | 'broadcast'
  | 'dumps' | 'logs' | 'cron'
  | 'requestTimeline' | 'queues' | 'feedFilters'
  | 'llm' | 'mcp' | 'testing' | 'plugins' | 'htmlPages'
  | 'teams'
  | 'webhooks'
  | 'jetbrains'

export type FeaturePage = {
  label: string
  to: string
  icon: FeatureIconName
  // New in the latest release: a NEW mark in the menu.
  isNew?: boolean
}

export const FEATURE_PAGES: Record<FeatureId, FeaturePage> = {
  sentry: { label: 'Sentry', to: '/features/sentry', icon: 'sentry' },
  opentelemetry: { label: 'OpenTelemetry', to: '/features/opentelemetry', icon: 'opentelemetry', isNew: true },
  traces: { label: 'Traces', to: '/features/traces', icon: 'trace' },
  csp: { label: 'CSP reports', to: '/features/csp-reports', icon: 'shield' },
  requestTimeline: { label: 'Request timeline', to: '/features/request-timeline', icon: 'view-timeline' },
  profiler: { label: 'Profiler', to: '/features/profiler', icon: 'profiler' },
  inspector: { label: 'Inspector', to: '/features/inspector', icon: 'inspector' },
  metrics: { label: 'Metrics', to: '/features/metrics', icon: 'metrics', isNew: true },
  xdebug: { label: 'Xdebug', to: '/features/xdebug', icon: 'bug' },
  httpDumps: { label: 'HTTP dumps', to: '/features/http-dumps', icon: 'http-dump' },
  proxy: { label: 'HTTP proxy', to: '/features/http-proxy', icon: 'proxy', isNew: true },
  mock: { label: 'Mock server', to: '/features/mock-server', icon: 'mock-server' },
  plugins: { label: 'Plugins', to: '/features/plugins', icon: 'plugin', isNew: true },
  email: { label: 'Email testing', to: '/features/email-testing', icon: 'smtp' },
  sms: { label: 'SMS testing', to: '/features/sms', icon: 'sms', isNew: true },
  broadcast: { label: 'Broadcast events', to: '/features/broadcast-events', icon: 'broadcast' },
  dumps: { label: 'Dumps (Ray, VarDumper)', to: '/features/dumps', icon: 'var-dump' },
  htmlPages: { label: 'HTML pages', to: '/features/html-pages', icon: 'html-page' },
  logs: { label: 'Logs', to: '/features/logs', icon: 'logs' },
  queues: { label: 'Queue jobs', to: '/features/queue-jobs', icon: 'layers' },
  cron: { label: 'Cron monitoring', to: '/features/cron-monitoring', icon: 'clock' },
  feedFilters: { label: 'Feed filters', to: '/features/feed-filters', icon: 'filter' },
  jetbrains: { label: 'JetBrains plugin', to: '/features/jetbrains-plugin', icon: 'puzzle' },
  teams: { label: 'For a team', to: '/features/teams', icon: 'users-group' },
  llm: { label: 'LLM calls', to: '/features/llm-calls', icon: 'llm', isNew: true },
  mcp: { label: 'MCP & API', to: '/features/mcp-api', icon: 'agent', isNew: true },
  testing: { label: 'Testing API', to: '/features/testing-api', icon: 'testing', isNew: true },
  webhooks: { label: 'Webhooks', to: '/features/webhooks', icon: 'webhook' },
}

export type FeatureGroup = { id: string, features: FeatureId[] }

// «Features» menu: grouped by the visitor's task, two or three groups a column.
// Group titles: nav.menu.groups.<id>.
export const FEATURE_MENU_COLUMNS: FeatureGroup[][] = [
  [
    { id: 'errors', features: ['sentry', 'opentelemetry', 'traces', 'requestTimeline', 'csp'] },
    { id: 'perf', features: ['profiler', 'inspector', 'metrics', 'xdebug'] },
  ],
  [
    { id: 'http', features: ['httpDumps', 'proxy', 'mock'] },
    { id: 'logs', features: ['dumps', 'htmlPages', 'logs', 'queues', 'cron'] },
  ],
  [
    { id: 'mail', features: ['email', 'sms', 'broadcast'] },
    { id: 'agents', features: ['llm', 'mcp', 'testing', 'plugins'] },
    { id: 'team', features: ['feedFilters', 'teams', 'webhooks', 'jetbrains'] },
  ],
]

// The release the NEW marks and the «What's new» link speak about.
export const FEATURE_RELEASE = {
  version: '2.23.0',
  tag: '2.23.0',
  url: 'https://github.com/buggregator/server/releases/tag/v2.23.0',
}
