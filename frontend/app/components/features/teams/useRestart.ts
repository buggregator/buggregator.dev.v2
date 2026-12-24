import { afterRestart, restartNote, type Storage } from './restart'

const RESTART_MS = 800

/**
 * The server that is restarted on every change of its two settings. What is
 * left shows when it is up again, by the settings of that moment; with
 * «reduce motion» at once.
 *
 * Owns: the timer and the settings the server last started with.
 */
export function useRestart(storage: Storage) {
  const started = ref<Storage>({ ...storage })
  const isRestarting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  function up() {
    started.value = { ...storage }
    isRestarting.value = false
  }

  function restart() {
    if (isRestarting.value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return up()
    isRestarting.value = true
    timer = setTimeout(up, RESTART_MS)
  }

  watch(storage, restart)
  onUnmounted(() => clearTimeout(timer))

  const left = computed(() => afterRestart(started.value))
  const note = computed(() => restartNote(started.value))

  return { left, note, isRestarting, restart }
}
