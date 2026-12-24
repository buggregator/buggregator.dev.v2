import type { Ref } from 'vue'

export const PANEL_WIDTH = { min: 320, max: 620, start: 404 } as const
// What stays for the code and the narrow bars around it.
const REST = 430
const KEY_STEP = 24

/**
 * The divider between the code and the panel, moved with the pointer or the
 * keys. Owns the width: `null` until it is moved, so that the style sheet
 * picks the first one for the size of the screen.
 */
export function usePanelWidth(ide: Ref<HTMLElement | null>, panel: Ref<HTMLElement | null>) {
  const width = ref<number | null>(null)
  // For the accessible value of the divider; measured once on the screen.
  const range = reactive({ now: PANEL_WIDTH.start as number, max: PANEL_WIDTH.max as number })
  let drag: { x: number, width: number } | null = null

  const current = () => panel.value?.offsetWidth ?? PANEL_WIDTH.start

  // As the `clamp()` of the style sheet has it.
  const widest = () => Math.max(PANEL_WIDTH.min, Math.min(PANEL_WIDTH.max, (ide.value?.clientWidth ?? Infinity) - REST))

  function resize(next: number) {
    range.max = widest()
    range.now = width.value = Math.round(Math.max(PANEL_WIDTH.min, Math.min(range.max, next)))
  }

  onMounted(() => {
    Object.assign(range, { now: current(), max: widest() })
  })

  function onPointerdown(e: PointerEvent) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag = { x: e.clientX, width: current() }
  }

  function onPointermove(e: PointerEvent) {
    if (drag) resize(drag.width + drag.x - e.clientX)
  }

  function onPointerup() {
    drag = null
  }

  function onKeydown(e: KeyboardEvent) {
    const next = { ArrowLeft: current() + KEY_STEP, ArrowRight: current() - KEY_STEP, Home: PANEL_WIDTH.min, End: PANEL_WIDTH.max }[e.key]
    if (next === undefined) return
    e.preventDefault()
    resize(next)
  }

  return {
    width: readonly(width),
    range: readonly(range),
    dividerOn: { pointerdown: onPointerdown, pointermove: onPointermove, pointerup: onPointerup, pointercancel: onPointerup, keydown: onKeydown },
  }
}
