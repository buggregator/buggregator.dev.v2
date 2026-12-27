import type { Ref } from 'vue'

/**
 * Says whether `el` is on the screen now. True on the server and until the
 * browser has looked, so a page without scripts still moves.
 *
 * Owns: the observer. For decoration: put `is-away` on the element while it is
 * false, and nothing in it moves (site-parts.css).
 */
export function useOnScreen(el: Ref<HTMLElement | null>): Ref<boolean> {
  const isOnScreen = ref(true)
  let observer: IntersectionObserver | undefined

  onMounted(() => {
    if (!el.value) return
    // A busy page delivers several looks in one call: the last one is now.
    observer = new IntersectionObserver((entries) => { isOnScreen.value = entries[entries.length - 1]!.isIntersecting })
    observer.observe(el.value)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return isOnScreen
}
