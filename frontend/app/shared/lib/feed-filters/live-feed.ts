import type { TeamEvent } from './filters.ts'

// The running feed of /features/feed-filters: pause, keep on top, favorites
// and Clear, with the rules of the app (frontend shared/lib/sticky-events).

export const ON_TOP_LIMIT = 3
const KEPT_IN_FEED = 60

export type LiveFeed = {
  // Newest first; an event on top is not among them.
  events: TeamEvent[]
  onTop: TeamEvent[]
  favorites: number[]
  isPaused: boolean
  // Came in during the pause.
  waiting: TeamEvent[]
}

export const createFeed = (events: TeamEvent[], onTop: TeamEvent[]): LiveFeed =>
  ({ events, onTop, favorites: onTop.map(e => e.id), isPaused: false, waiting: [] })

export function receive(feed: LiveFeed, event: TeamEvent) {
  const list = feed.isPaused ? feed.waiting : feed.events
  list.unshift(event)
  if (!feed.isPaused) list.splice(KEPT_IN_FEED)
}

/** Each action answers with what to tell the person. */
export function togglePause(feed: LiveFeed): string {
  feed.isPaused = !feed.isPaused
  const count = feed.waiting.length
  if (feed.isPaused || !count) return ''
  feed.events = [...feed.waiting, ...feed.events].slice(0, KEPT_IN_FEED)
  feed.waiting = []
  return count === 1 ? '1 event came in meanwhile. Here it is.' : `${count} events came in meanwhile. Here they are.`
}

export function toggleFavorite(feed: LiveFeed, id: number): string {
  if (feed.favorites.includes(id)) {
    feed.favorites = feed.favorites.filter(f => f !== id)
    return feed.onTop.some(e => e.id === id) ? 'Not a favorite any more: still on top, but Clear will remove it.' : ''
  }
  feed.favorites.push(id)
  return 'In favorites: Clear leaves it.'
}

export function toggleOnTop(feed: LiveFeed, id: number): string {
  const kept = feed.onTop.find(e => e.id === id)
  if (kept) {
    feed.onTop = feed.onTop.filter(e => e !== kept)
    feed.events = [kept, ...feed.events].sort((a, b) => b.id - a.id)
    return feed.favorites.includes(id) ? 'Released. It is still a favorite.' : 'Released.'
  }
  if (feed.onTop.length >= ON_TOP_LIMIT) return 'Three events are on top already. Release one first.'
  const event = feed.events.find(e => e.id === id)
  if (!event) return ''
  feed.events = feed.events.filter(e => e.id !== id)
  feed.onTop.push(event)
  if (!feed.favorites.includes(id)) feed.favorites.push(id)
  return 'Kept on top, and in favorites.'
}

/** Clear takes all but the favorites, and ends a pause. */
export function clear(feed: LiveFeed): string {
  const isFavorite = (e: TeamEvent) => feed.favorites.includes(e.id)
  feed.events = feed.events.filter(isFavorite)
  feed.onTop = feed.onTop.filter(isFavorite)
  // They were stored too, only not shown yet.
  feed.waiting = []
  feed.isPaused = false
  return `Cleared. Favorites that stayed: ${feed.events.length + feed.onTop.length}.`
}

/** P pauses, but not while typing and not as part of a shortcut. */
export function isPauseKey(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'repeat' | 'defaultPrevented'>, isTyping: boolean): boolean {
  const hasModifier = event.ctrlKey || event.metaKey || event.altKey || event.shiftKey
  return event.key.toLowerCase() === 'p' && !hasModifier && !isTyping && !event.repeat && !event.defaultPrevented
}
