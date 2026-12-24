/**
 * A number that runs to its new value in half a second. The first value is
 * there at once, also in the server's HTML; with reduced motion every one is.
 */
export function useCountTo(target: () => number, duration = 450) {
  const shown = ref(target())
  let frame = 0

  watch(target, (to) => {
    cancelAnimationFrame(frame)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shown.value = to
      return
    }
    const from = shown.value
    const start = performance.now()
    const step = (now: number) => {
      const done = Math.min(1, Math.max(0, now - start) / duration)
      shown.value = Math.round(from + (to - from) * done)
      if (done < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  })
  onUnmounted(() => cancelAnimationFrame(frame))

  return shown
}
