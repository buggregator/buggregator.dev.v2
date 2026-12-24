import type { Ref } from 'vue'
import { TEAM_EVENTS } from '~/data/feed-filters-demo'
import type { TeamEvent } from '~/shared/lib/feed-filters/filters'
import { clear, createFeed, isPauseKey, receive, toggleFavorite, toggleOnTop, togglePause, type LiveFeed } from '~/shared/lib/feed-filters/live-feed'

// The hour once more, with a quarter of the CI's events.
const SOURCE = TEAM_EVENTS.filter(e => e.host !== 'ci-runner-3' || e.id % 4 === 0)
const FIRST_ROWS = 8
const EVERY_MS = 900

const nth = (n: number): TeamEvent => ({ ...SOURCE[n % SOURCE.length]!, id: n, minute: 15.2 + n * 0.02 })
// The one event Ada works on.
const BUG: TeamEvent = { ...TEAM_EVENTS.find(e => e.host === 'ada-laptop' && e.type === 'sentry')!, id: -1, minute: 15.1 }

/**
 * The running feed. Owns the events and what the person did to them, the P
 * key of the page, and the timer: it runs only while `target` is on screen
 * and the tab is visible, never with reduced motion. `isHeld` (the pointer or
 * the focus is on a row) holds the list still, unless it is paused anyway.
 */
export function useLiveFeed(target: Ref<HTMLElement | null>, isHeld: Ref<boolean>) {
  const feed = reactive<LiveFeed>(createFeed(Array.from({ length: FIRST_ROWS }, (_, i) => nth(FIRST_ROWS - 1 - i)), [BUG]))
  const message = ref('')
  let next = FIRST_ROWS
  let timer: ReturnType<typeof setInterval> | undefined
  let observer: IntersectionObserver | undefined
  let isOnScreen = false

  const tick = () => {
    if (feed.isPaused || !isHeld.value) receive(feed, nth(next++))
  }

  function sync() {
    clearInterval(timer)
    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isOnScreen && !document.hidden && !isCalm) timer = setInterval(tick, EVERY_MS)
  }

  const pause = () => { message.value = togglePause(feed) }

  function onKeydown(event: KeyboardEvent) {
    const at = event.target instanceof Element ? event.target : null
    if (isPauseKey(event, !!at?.closest('input, textarea, select, [contenteditable]'))) pause()
  }

  onMounted(() => {
    observer = new IntersectionObserver(([entry]) => {
      isOnScreen = !!entry?.isIntersecting
      sync()
    })
    if (target.value) observer.observe(target.value)
    document.addEventListener('visibilitychange', sync)
    document.addEventListener('keydown', onKeydown)
  })
  onUnmounted(() => {
    clearInterval(timer)
    observer?.disconnect()
    document.removeEventListener('visibilitychange', sync)
    document.removeEventListener('keydown', onKeydown)
  })

  return {
    feed,
    message,
    pause,
    clearFeed: () => { message.value = clear(feed) },
    favorite: (id: number) => { message.value = toggleFavorite(feed, id) },
    keepOnTop: (id: number) => { message.value = toggleOnTop(feed, id) },
  }
}
