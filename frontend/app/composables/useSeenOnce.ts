import type { Ref } from 'vue'

/**
 * Calls `onSeen` once, when `el` comes on the screen. A busy page may deliver
 * «not yet» and «now» in one call, so any entry of the call counts.
 *
 * Owns: the observer. `start()` starts it later than on mount.
 */
export function useSeenOnce(el: Ref<HTMLElement | null>, onSeen: () => void, options: IntersectionObserverInit & { isManual?: boolean } = {}) {
  const { isManual, ...init } = options
  let observer: IntersectionObserver | undefined

  function start() {
    if (!el.value) return
    observer = new IntersectionObserver((entries) => {
      if (!entries.some(e => e.isIntersecting)) return
      observer?.disconnect()
      onSeen()
    }, init)
    observer.observe(el.value)
  }

  onMounted(() => { if (!isManual) start() })
  onBeforeUnmount(() => observer?.disconnect())

  return { start }
}
