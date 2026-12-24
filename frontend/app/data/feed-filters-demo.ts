import packed from './mocks/feed-filters-feature.json' with { type: 'json' }
import type { FilterKey, TeamEvent } from '../shared/lib/feed-filters/filters.ts'
import { FEATURE_ICONS, outlineIcon, type FeatureIconName } from './feature-icons.ts'

// The story of /features/feed-filters: one hour of a team's shared server,
// 412 made-up events (#12110). The same list sent to a clean 2.23.0 gives the
// same counts. Packed: a time in minutes, then indexes into `values`, -1 for none.
const FIELDS = ['type', 'title', 'source', 'host', 'env', 'user', 'channel', 'level', 'release', 'tag'] as const

function unpack([minute, ...indexes]: number[], id: number): TeamEvent {
  const fields = FIELDS.flatMap((field, i) => (indexes[i]! < 0 ? [] : [[field, packed.values[indexes[i]!]!]]))
  return { id, minute: minute!, ...Object.fromEntries(fields) } as TeamEvent
}

// The team's server in the examples.
export const SERVER_ADDRESS = 'buggregator.team'

/** Newest first, as the feed shows them. */
export const TEAM_EVENTS: TeamEvent[] = packed.events.map(unpack).reverse()

// The machines of the hour, the busiest first; '' are the events without one.
export const MACHINES = ['ci-runner-3', 'staging-1', 'ben-pc', 'mia-mbp', 'ada-laptop', '']

export const EVENT_TYPES: Record<TeamEvent['type'], { label: string, icon: FeatureIconName }> = {
  sentry: { label: 'Sentry', icon: 'sentry' },
  monolog: { label: 'Monolog', icon: 'logs' },
  ray: { label: 'Ray', icon: 'var-dump' },
  smtp: { label: 'Mail', icon: 'smtp' },
  sms: { label: 'SMS', icon: 'sms' },
}

export const FILTER_LABELS: Record<FilterKey, string> = {
  type: 'Type', host: 'Host', env: 'Environment', user: 'User', channel: 'Monolog channel', level: 'Level', release: 'Release', tag: 'Tag',
}

/** A value as the filter line says it: the types have names. */
export const valueLabel = (key: FilterKey, value: string) => (key === 'type' && EVENT_TYPES[value as TeamEvent['type']]?.label) || value

// Ready filters over the machines, as the query of the address.
export const PRESETS = [
  { label: 'Everyone', query: '' },
  { label: 'Only my laptop', query: 'host=ada-laptop' },
  { label: 'All but the CI', query: 'not.host=ci-runner-3' },
  { label: 'My errors', query: 'host=ada-laptop&level=error' },
]

export const LINK_EXAMPLES = [
  { label: 'Mia’s laptop', query: '?host=mia-mbp' },
  { label: 'One feature', query: '?tag=feature:checkout' },
  { label: 'One customer', query: '?env=staging&user=anna@example.com' },
  { label: 'Errors, no CI', query: '?type=sentry&not.host=ci-runner-3' },
]

// Which kind of event carries which field: modules/*/facets.go of 2.23.0.
export type FieldKey = Exclude<FilterKey, 'type'> | 'trace'

export const FIELD_COLUMNS: { key: FieldKey, label: string, name: string }[] = [
  { key: 'host', label: 'Host', name: 'machine name' },
  { key: 'env', label: 'Env', name: 'environment' },
  { key: 'user', label: 'User', name: 'user' },
  { key: 'channel', label: 'Channel', name: 'channel' },
  { key: 'level', label: 'Level', name: 'level' },
  { key: 'release', label: 'Release', name: 'release' },
  { key: 'tag', label: 'Tag', name: 'tag' },
  { key: 'trace', label: 'Trace', name: 'trace id' },
]

// The app's Inspector icon; the site has no page about it.
const INSPECTOR_ICON = outlineIcon('M3 13a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -6', 'M15 9a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -10', 'M9 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v14a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -14', 'M4 20h14')

export const EVENT_KINDS: { label: string, svg: string, fields: FieldKey[] }[] = [
  { label: 'Sentry errors', svg: FEATURE_ICONS.sentry, fields: ['host', 'env', 'user', 'channel', 'level', 'release', 'tag'] },
  { label: 'Monolog logs', svg: FEATURE_ICONS.logs, fields: ['host', 'channel', 'level', 'trace'] },
  { label: 'Ray dumps', svg: FEATURE_ICONS['var-dump'], fields: ['host'] },
  { label: 'VarDumper dumps', svg: FEATURE_ICONS['var-dump'], fields: ['host'] },
  { label: 'HTTP dumps', svg: FEATURE_ICONS['http-dump'], fields: ['host', 'trace'] },
  { label: 'Profiles', svg: FEATURE_ICONS.profiler, fields: ['host', 'tag'] },
  { label: 'Inspector', svg: INSPECTOR_ICON, fields: ['host', 'user'] },
  { label: 'Mail', svg: FEATURE_ICONS.smtp, fields: ['trace'] },
  { label: 'SMS', svg: FEATURE_ICONS.sms, fields: [] },
  { label: 'Broadcast events', svg: FEATURE_ICONS.broadcast, fields: [] },
  { label: 'HTML pages', svg: FEATURE_ICONS['html-page'], fields: [] },
  { label: 'CSP reports', svg: FEATURE_ICONS.shield, fields: [] },
]

/** What a filter on this field does to a kind of event. */
export function fate(fields: FieldKey[], field: FieldKey, hides: boolean): 'compared' | 'gone' | 'stays' {
  if (fields.includes(field)) return 'compared'
  return hides ? 'stays' : 'gone'
}
