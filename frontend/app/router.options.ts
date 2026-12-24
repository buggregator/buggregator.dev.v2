import type { RouterConfig } from '@nuxt/schema'
import type { RouterScrollBehavior } from 'vue-router'

// Where a page stands after a change of address. Another page: at once at its
// top, at its anchor, or on Back where the reader left it. Links inside a page
// keep the smooth scroll of `html` (design-tokens.css). Nuxt's own version has
// the same steps but lets `html` animate a new page too.
const clean = (path: string) => path.replace(/\/$/, '')

function anchor(hash: string) {
  let el: Element | null = null
  // A hash may be no selector at all: `#/x`, `#1`.
  try { el = document.querySelector(hash) } catch { return null }
  return el && { el, top: Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0 }
}

export default {
  scrollBehavior(to, from, saved): ReturnType<RouterScrollBehavior> {
    if (clean(to.path) === clean(from.path) && from.matched.length) {
      // The anchor before `saved`: a click on an in-page link brings a saved place too.
      if (to.hash) return anchor(to.hash) ?? false
      if (saved) return { ...saved, behavior: 'instant' }
      return from.hash ? { left: 0, top: 0 } : false
    }
    const place = () => ({ ...(saved || (to.hash && anchor(to.hash)) || { left: 0, top: 0 }), behavior: 'instant' as const })
    // The first page is there already; the next one comes after its data.
    if (!from.matched.length) return place()
    const nuxt = useNuxtApp()
    return new Promise<Awaited<ReturnType<RouterScrollBehavior>>>((resolve) => {
      nuxt.hooks.hookOnce('page:loading:end', () => { requestAnimationFrame(() => resolve(place())) })
    })
  },
} satisfies RouterConfig
