import type { TipFeature, TipSummary } from '../../server/lib/tips'
import { tipFeatureKey } from '../composables/useTips.ts'
import { FEATURE_PAGES, type FeatureId } from './features.ts'

// Feature page → the filter of /tips with its tips. A page without tips has no line.
export const FEATURE_TIPS: Partial<Record<FeatureId, TipFeature>> = {
  sentry: 'Sentry',
  opentelemetry: 'OpenTelemetry',
  csp: 'CSP',
  profiler: 'Profiler',
  xdebug: 'Xdebug',
  httpDumps: 'HTTP',
  proxy: 'HTTP',
  mock: 'Mock server',
  email: 'Mail',
  sms: 'SMS',
  broadcast: 'Broadcast',
  dumps: 'Dumps',
  logs: 'Logs',
  cron: 'Crons',
  mcp: 'MCP',
  llm: 'LLM calls',
}

export type TipCounts = Partial<Record<TipFeature, number>>

export function countTips(tips: Pick<TipSummary, 'feature'>[]): TipCounts {
  const counts: TipCounts = {}
  for (const { feature } of tips) counts[feature] = (counts[feature] ?? 0) + 1
  return counts
}

/** «22 tips for Email testing» and its address; null where there are no tips. */
export function tipsLinkFor(path: string, counts: TipCounts): { to: string, text: string } | null {
  const id = (Object.keys(FEATURE_TIPS) as FeatureId[]).find(f => FEATURE_PAGES[f].to === path)
  const filter = id && FEATURE_TIPS[id]
  const count = filter && counts[filter]
  if (!id || !filter || !count) return null
  // Two pages share a filter: the list is wider than the page, so it is named by the filter.
  const isShared = Object.values(FEATURE_TIPS).filter(f => f === filter).length > 1
  return {
    to: `/tips?feature=${tipFeatureKey(filter)}`,
    text: `${count} ${count === 1 ? 'tip' : 'tips'} for ${isShared ? filter : FEATURE_PAGES[id].label}`,
  }
}
