import type { Ref } from 'vue'

/**
 * Cards that change their place, from one list to another too: each slides
 * from where it was. A card is found by its `data-card`. `change` is what
 * moves them. Nothing slides with «reduce motion».
 *
 * Owns: nothing but the measuring; the lists stay the caller's.
 */
export function useMovingCards(box: Ref<HTMLElement | null>, change: () => unknown) {
  const places = () => new Map([...box.value?.querySelectorAll<HTMLElement>('[data-card]') ?? []].map(el => [el.dataset.card, { el, at: el.getBoundingClientRect() }]))

  // Before the DOM is changed, and once more after it.
  watch(change, async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const before = places()
    await nextTick()
    for (const [card, { el, at }] of places()) {
      const from = before.get(card)?.at
      if (!from || (from.left === at.left && from.top === at.top)) continue
      el.animate([{ transform: `translate(${from.left - at.left}px, ${from.top - at.top}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
    }
  })
}
