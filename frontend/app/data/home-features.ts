import { FEATURE_PAGES, type FeatureId } from './features.ts'
import type { FeatureIconName } from './feature-icons'

// «What do you need to find out?» on the home page: all 22 features under six
// questions. The order differs from the menu on purpose.

export type HomeFeatureId = FeatureId | 'traces' | 'llm' | 'testing'
export type HomeFeature = { id: HomeFeatureId, label: string, icon: FeatureIconName, to?: string }

// Features whose page is not on the site yet. The page in FEATURE_PAGES wins,
// so a card gets its link together with its page.
const WITHOUT_PAGE: Partial<Record<HomeFeatureId, { label: string, icon: FeatureIconName }>> = {
  traces: { label: 'Traces', icon: 'trace' },
  llm: { label: 'LLM calls', icon: 'llm' },
  testing: { label: 'Testing API', icon: 'testing' },
}

export function homeFeature(id: HomeFeatureId): HomeFeature {
  const page = (FEATURE_PAGES as Partial<Record<HomeFeatureId, HomeFeature>>)[id] ?? WITHOUT_PAGE[id]
  if (!page) throw new Error(`No feature ${id}`)
  return { id, label: page.label, icon: page.icon, to: 'to' in page ? page.to as string : undefined }
}

// Titles: home.features.groups.<id>.
export const HOME_FEATURE_GROUPS: { id: string, features: HomeFeatureId[] }[] = [
  { id: 'broke', features: ['sentry', 'traces', 'requestTimeline', 'csp'] },
  { id: 'slow', features: ['profiler', 'metrics', 'xdebug'] },
  { id: 'talk', features: ['httpDumps', 'proxy', 'mock'] },
  { id: 'send', features: ['email', 'sms', 'broadcast'] },
  { id: 'back', features: ['dumps', 'htmlPages', 'logs', 'queues', 'cron'] },
  { id: 'team', features: ['llm', 'mcp', 'testing', 'feedFilters'] },
]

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
