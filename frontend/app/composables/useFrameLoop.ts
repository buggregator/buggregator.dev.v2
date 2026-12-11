import type { Ref } from 'vue'

/**
 * A requestAnimationFrame loop capped at `fps` that runs only while it is
 * started, `target` is on screen and the tab is visible; otherwise the frame
 * is cancelled, not throttled. `tick` gets the loop's own clock in seconds
 * (it stands still while paused) and the step since the last frame.
 * Client only: observers are made on mount and dropped on unmount.
 */
export function useFrameLoop(target: Ref<HTMLElement | null>, tick: (t: number, dt: number) => void, fps = 30) {
  let raf = 0
  let started = false
  let onScreen = false
  let last = 0
  let clock = 0
  const minGap = 1000 / fps - 2
  let io: IntersectionObserver | null = null

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (!last) last = now
    const gap = now - last
    if (gap < minGap) return
    last = now
    const dt = Math.min(gap, 100) / 1000
    clock += dt
    tick(clock, dt)
  }

  const sync = () => {
    const run = started && onScreen && document.visibilityState === 'visible'
    if (run && !raf) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
    else if (!run && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  onMounted(() => {
    if (!target.value) return
    io = new IntersectionObserver((entries) => {
      onScreen = entries.some(e => e.isIntersecting)
      sync()
    })
    io.observe(target.value)
    document.addEventListener('visibilitychange', sync)
  })

  onBeforeUnmount(() => {
    started = false
    sync()
    io?.disconnect()
    document.removeEventListener('visibilitychange', sync)
  })

  return {
    start() { started = true; sync() },
    stop() { started = false; sync() },
    /** Set the loop's clock back to 0 (e.g. when the scene is rebuilt). */
    reset() { clock = 0 },
    get running() { return raf !== 0 },
  }
}
