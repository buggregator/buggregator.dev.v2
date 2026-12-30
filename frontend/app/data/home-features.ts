import { FEATURE_PAGES, type FeatureId, type FeaturePage } from './features.ts'

// «What do you need to find out?» on the home page: every feature under six
// questions. The order differs from the menu on purpose.

export type HomeFeatureId = FeatureId
export type HomeFeature = FeaturePage & { id: HomeFeatureId }
export type HomeFeatureGroup = { id: string, features: HomeFeatureId[] }

export const homeFeature = (id: HomeFeatureId): HomeFeature => ({ id, ...FEATURE_PAGES[id] })

// Titles: home.features.groups.<id>.
export const HOME_FEATURE_GROUPS: HomeFeatureGroup[] = [
  { id: 'broke', features: ['sentry', 'opentelemetry', 'traces', 'requestTimeline', 'csp'] },
  { id: 'slow', features: ['profiler', 'inspector', 'metrics', 'xdebug'] },
  { id: 'talk', features: ['httpDumps', 'proxy', 'mock'] },
  { id: 'send', features: ['email', 'sms', 'broadcast'] },
  { id: 'back', features: ['dumps', 'htmlPages', 'logs', 'queues', 'cron', 'plugins'] },
  { id: 'team', features: ['llm', 'mcp', 'testing', 'feedFilters', 'teams', 'webhooks', 'jetbrains'] },
]

/** The groups in three columns, first to third and fourth to sixth. */
const COLUMNS = 3
export const HOME_FEATURE_COLUMNS = Array.from({ length: COLUMNS }, (_, i) => HOME_FEATURE_GROUPS.filter((_, j) => j % COLUMNS === i))

// «Nine things you can stop running»: the tab of the tool and what takes over.
// Texts: home.replaces.before.<id> and home.replaces.now.<id>.
export const REPLACED_TOOLS: { id: string, tab: string, feature: HomeFeatureId, name?: string }[] = [
  { id: 'email', tab: 'Mailpit', feature: 'email' },
  { id: 'http', tab: 'webhook.site', feature: 'httpDumps' },
  { id: 'errors', tab: 'Sentry', feature: 'sentry' },
  { id: 'mock', tab: 'Mockoon', feature: 'mock' },
  { id: 'dumps', tab: 'Ray', feature: 'dumps', name: 'Dumps' },
  { id: 'prof', tab: 'XHProf UI', feature: 'profiler' },
  { id: 'logs', tab: 'tail -f', feature: 'logs' },
  { id: 'proxy', tab: 'Charles', feature: 'proxy' },
  { id: 'sms', tab: 'SMS sandbox', feature: 'sms' },
]

/** The tab that gets the focus when `closed` goes away: the next one, else the first left. */
export function nextOpenTab(ids: string[], closed: ReadonlySet<string>, id: string): string | null {
  const after = ids.slice(ids.indexOf(id) + 1).find(i => !closed.has(i))
  return after ?? ids.find(i => i !== id && !closed.has(i)) ?? null
}
