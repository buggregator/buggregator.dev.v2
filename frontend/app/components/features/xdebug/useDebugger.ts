import { changedVariables, firstPause, nextPause, place, toggleBreakpoint, type Session, type Step } from './debugger'
import { SUM_LINE, type Ending } from './story'

// The app releases a script that has waited this long for a command.
const IDLE_SECONDS = 600
const FIRST_BREAKPOINT = place(SUM_LINE.file, SUM_LINE.line)

/**
 * The drawn debugger. Owns the pause, the breakpoints, the chosen frame, the
 * open variables, the countdown and how the session ended.
 */
export function useDebugger(session: Session) {
  const { pauses } = session
  const breakpoints = shallowRef<ReadonlySet<string>>(new Set([FIRST_BREAKPOINT]))
  const at = ref(firstPause(pauses, breakpoints.value)!)
  const previous = ref<number | null>(null)
  const frameIndex = ref(0)
  const ending = ref<Ending | null>(null)
  const note = ref('')
  const isStepped = ref(false)
  // «Stop this request?» is open. It never outlives its session.
  const isAsking = ref(false)
  const openVariables = ref(new Set(['$prices']))
  // Goes up with every command: the code window shows the paused line anew.
  const moves = ref(0)

  const pause = computed(() => pauses[at.value]!)
  const frame = computed(() => pause.value.frames[frameIndex.value]!)
  const changed = computed(() =>
    previous.value === null || frameIndex.value ? new Set<string>() : changedVariables(pauses[previous.value]!, pause.value))

  const { secondsLeft, restart } = useCountdown(IDLE_SECONDS, () => !ending.value, () => end('timed-out'))

  function moveTo(index: number) {
    at.value = index
    frameIndex.value = 0
    moves.value++
  }

  function end(how: Ending) {
    isAsking.value = false
    if (ending.value) return
    note.value = ''
    ending.value = how
  }

  function step(command: Step) {
    isAsking.value = false
    if (ending.value) return
    note.value = ''
    isStepped.value = true
    restart()
    const next = nextPause(pauses, at.value, command, breakpoints.value)
    if (next === null) return end('finished')
    previous.value = at.value
    moveTo(next)
  }

  function start() {
    isAsking.value = false
    const first = firstPause(pauses, breakpoints.value)
    note.value = ''
    previous.value = null
    isStepped.value = false
    openVariables.value = new Set(['$prices'])
    ending.value = first === null ? 'finished' : null
    restart()
    moveTo(first ?? pauses.length - 1)
  }

  /** The line the breakpoint ended up on. */
  function toggleLine(line: number): number {
    const result = toggleBreakpoint(session, breakpoints.value, frame.value.file, line)
    breakpoints.value = result.breakpoints
    note.value = result.note
    return result.line
  }

  function toggleVariable(fullName: string) {
    if (!openVariables.value.delete(fullName)) openVariables.value.add(fullName)
  }

  return { at, pause, frame, frameIndex, ending, note, isStepped, isAsking, moves, breakpoints, openVariables, changed, secondsLeft, step, end, start, toggleLine, toggleVariable }
}

/** Counts whole seconds down to `onEnd` while `isRunning` says so and the tab is visible. */
function useCountdown(seconds: number, isRunning: () => boolean, onEnd: () => void) {
  const secondsLeft = ref(seconds)
  let timer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    timer = setInterval(() => {
      if (document.hidden || !isRunning()) return
      secondsLeft.value--
      if (secondsLeft.value <= 0) onEnd()
    }, 1000)
  })
  onUnmounted(() => clearInterval(timer))

  return { secondsLeft, restart: () => { secondsLeft.value = seconds } }
}
