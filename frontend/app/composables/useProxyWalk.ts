import type { Ref } from 'vue'
import { PROXY_WALKS, type ProxyRule, type WalkStep, type WalkStop } from '~/data/home-config'

const GAP = 26
const STEP_MS = 380
const LOOKS = { back: ' rotate(180deg)', dropped: ' rotate(200deg) translateY(-30px)', hidden: '' }
const OPACITY = { back: 1, dropped: 0.5, hidden: 0 }

/**
 * The beetle on the wire of the proxy demo: walks as far as the picked rule
 * lets it and stays there. The first walk starts when the wire is on the
 * screen. With «reduce motion» it only stands at its place.
 *
 * Owns: the animation of `walker`. `wire` holds app, line, proxy, line, API,
 * side by side or, on a phone, one under the other.
 */
export function useProxyWalk(wire: Ref<HTMLElement | null>, walker: Ref<HTMLElement | null>, rule: Ref<ProxyRule>) {
  let animation: Animation | undefined

  function frames(steps: WalkStep[]): Keyframe[] {
    const box = wire.value!.getBoundingClientRect()
    const [app, , proxy, , api] = [...wire.value!.children].map(e => e.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect, DOMRect, DOMRect]
    const isDown = app.left === api.left
    const start = (r: DOMRect) => (isDown ? r.top - box.top : r.left - box.left) - GAP
    const end = (r: DOMRect) => (isDown ? r.bottom - box.top : r.right - box.left) + GAP
    const stops: Record<WalkStop, number> = { app: end(app), in: start(proxy), out: end(proxy), api: start(api) }
    return steps.map(({ at, look }) => ({
      transform: (isDown ? `translate(${box.width / 2}px, ${stops[at] - box.height / 2}px)` : `translate(${stops[at]}px, 0)`) + (look ? LOOKS[look] : ''),
      opacity: look ? OPACITY[look] : 1,
    }))
  }

  /** Stand at the end of the walk; `isWalking`: go there first. */
  function show(isWalking: boolean) {
    if (!wire.value || !walker.value) return
    animation?.cancel()
    const path = frames(PROXY_WALKS[rule.value])
    Object.assign(walker.value.style, path.at(-1))
    if (!isWalking || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    animation = walker.value.animate(path, { duration: path.length * STEP_MS, easing: 'ease-in-out' })
  }
  const stand = () => show(false)

  watch(rule, () => show(true), { flush: 'post' })
  useSeenOnce(wire, () => show(true), { threshold: 0.6 })
  onMounted(() => {
    stand()
    window.addEventListener('resize', stand)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', stand)
    animation?.cancel()
  })
}
