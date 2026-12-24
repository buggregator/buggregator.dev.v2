// The filter rules of the feed in Buggregator 2.23.0 (server
// internal/storage/facets.go, frontend shared/lib/feed-filters).

export const FILTER_KEYS = ['type', 'host', 'env', 'user', 'channel', 'level', 'release', 'tag'] as const
export type FilterKey = typeof FILTER_KEYS[number]

export type TeamEvent = {
  id: number
  // Minutes after 14:00.
  minute: number
  type: 'sentry' | 'monolog' | 'ray' | 'smtp' | 'sms'
  title: string
  source: string
} & Partial<Record<Exclude<FilterKey, 'type'>, string>>

// `not` hides the events with this value.
export type FeedFilter = { key: FilterKey, value: string, not: boolean }

// Each tag name is a field of its own: `tag=a:1&tag=b:2` needs both.
const fieldOf = ({ key, value }: FeedFilter) => (key === 'tag' ? `tag:${value.split(':')[0]}` : key)

/**
 * Values of one field: any of them. Fields: all of them. `not` hides, and
 * keeps the events that do not have the field.
 */
export function matches(event: TeamEvent, filters: FeedFilter[]): boolean {
  const kept = new Map<string, boolean>()
  for (const filter of filters) {
    const isHit = event[filter.key] === filter.value
    if (!filter.not) kept.set(fieldOf(filter), isHit || !!kept.get(fieldOf(filter)))
    else if (isHit) return false
  }
  return [...kept.values()].every(Boolean)
}

/** The search box of the feed: the text as it stands somewhere in the event, in any case. */
export function search(events: TeamEvent[], text: string): TeamEvent[] {
  const wanted = text.trim().toLowerCase()
  return events.filter(e => `${e.title} ${e.source}`.toLowerCase().includes(wanted))
}

export type ValueCount = { value: string, count: number }

/**
 * The values of a field with their events, most frequent first, then by name. The field's
 * own filter does not count, so the other values stay in sight.
 */
export function valueCounts(events: TeamEvent[], filters: FeedFilter[], key: FilterKey): ValueCount[] {
  const counts = new Map<string, number>()
  for (const event of events) {
    const value = event[key]
    if (!value) continue
    const own = fieldOf({ key, value, not: false })
    if (matches(event, filters.filter(f => fieldOf(f) !== own))) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}

const isSame = (a: FeedFilter, b: FeedFilter) => a.key === b.key && a.value === b.value && a.not === b.not

/** Adds the filter or takes it away; with the other sign it is replaced. */
export function toggleFilter(filters: FeedFilter[], next: FeedFilter): FeedFilter[] {
  const others = filters.filter(f => f.key !== next.key || f.value !== next.value)
  return filters.some(f => isSame(f, next)) ? others : [...others, next]
}

/** The filters as the address of the page says them. */
export const toQuery = (filters: FeedFilter[]) => filters.map(f => `${f.not ? 'not.' : ''}${f.key}=${f.value}`).join('&')

/** Reads an address or its query; `unknown` are the parameters that are no filter. */
export function parseQuery(address: string): { filters: FeedFilter[], unknown: string[] } {
  let filters: FeedFilter[] = []
  const unknown: string[] = []
  new URLSearchParams(address.trim().replace(/^.*\?/, '')).forEach((raw, param) => {
    const not = param.startsWith('not.')
    const key = param.replace(/^not\./, '') as FilterKey
    const value = key === 'level' ? raw.trim().toLowerCase() : raw.trim()
    // A type is picked, never hidden; a tag is name:value.
    if (!FILTER_KEYS.includes(key) || (key === 'type' && not)) return unknown.push(param)
    if (!value || (key === 'tag' && !/^[^:]+:/.test(value))) return
    const next = { key, value, not }
    if (!filters.some(f => isSame(f, next))) filters = toggleFilter(filters, next)
  })
  return { filters, unknown }
}

/** 52.4 → 14:52:24 */
export function clock(minute: number): string {
  const seconds = Math.floor(minute * 60 + 1e-6)
  const two = (n: number) => String(n).padStart(2, '0')
  return `14:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`
}
