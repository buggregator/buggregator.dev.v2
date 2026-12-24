// The rules of the drawn debugger. They work on one recorded session: every
// place where PHP can pause, in order, with its stack and variables
// (session.json, read from Buggregator 2.23.0, PHP 8.4, Xdebug 3.5.3).
export type Variable = {
  name: string
  fullName: string
  type: string
  className?: string
  value?: string
  count?: number
  children?: Variable[]
}
export type Frame = { where: string, file: string, line: number, variables: Variable[] }
export type Pause = { file: string, line: number, frames: Frame[] }
// `stopsAt`: where Xdebug puts a breakpoint set on this line; null: nowhere.
export type SourceLine = { text: string, stopsAt: number | null }
export type Session = { pauses: Pause[], sources: Record<string, SourceLine[]> }

export type Step = 'run' | 'over' | 'into' | 'out'
export type Breakpoints = ReadonlySet<string>

export const place = (file: string, line: number) => `${file}:${line}`
export const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1)

/** Where the script pauses next, or null when it runs to its end. */
export function nextPause(pauses: Pause[], from: number, step: Step, breakpoints: Breakpoints): number | null {
  const depth = pauses[from]!.frames.length
  const next = pauses.findIndex(({ file, line, frames }, i) => i > from && (
    breakpoints.has(place(file, line))
    || step === 'into'
    || (step === 'over' && frames.length <= depth)
    || (step === 'out' && frames.length < depth)
  ))
  return next < 0 ? null : next
}

/** The first breakpoint the script comes to, or null. */
export function firstPause(pauses: Pause[], breakpoints: Breakpoints): number | null {
  const first = pauses.findIndex(({ file, line }) => breakpoints.has(place(file, line)))
  return first < 0 ? null : first
}

// The recording starts inside the call on line 11: this file has run before it.
const ENTRY_FILE = '/app/public/index.php'

/**
 * A click on a line number. Xdebug moves a breakpoint to the next line with
 * code, but not out of its function. `line` is where it ended up, `note`
 * says what the visitor would not expect.
 */
export function toggleBreakpoint({ pauses, sources }: Session, breakpoints: Breakpoints, file: string, line: number) {
  const changed = new Set(breakpoints)
  if (changed.delete(place(file, line))) return { breakpoints: changed, line, note: '' }

  const target = sources[file]![line - 1]!.stopsAt
  if (target === null) return { breakpoints: changed, line, note: `No code runs on line ${line}, so nothing can stop there.` }
  if (file === ENTRY_FILE) return { breakpoints: changed, line, note: `This recording starts later: PHP has already passed line ${target}.` }
  if (!pauses.some(p => p.file === file && p.line === target)) {
    return { breakpoints: changed, line, note: `The recorded session does not pass line ${target}.` }
  }
  changed.add(place(file, target))
  return {
    breakpoints: changed,
    line: target,
    note: target === line ? '' : `No code runs on line ${line}, so the breakpoint moved to line ${target}.`,
  }
}

function flatValues(variables: Variable[], into = new Map<string, string>()) {
  for (const v of variables) {
    into.set(v.fullName, `${v.type}:${v.value ?? ''}:${v.count ?? ''}`)
    if (v.children) flatValues(v.children, into)
  }
  return into
}

/** Full names of the variables that differ from the pause before, in the same function only (as the app: another call of it counts too). */
export function changedVariables(before: Pause | null, now: Pause): Set<string> {
  const isSameFunction = before?.frames.length === now.frames.length && before.frames[0]!.where === now.frames[0]!.where
  if (!before || !isSameFunction) return new Set()
  const old = flatValues(before.frames[0]!.variables)
  return new Set([...flatValues(now.frames[0]!.variables)].filter(([name, value]) => old.get(name) !== value).map(([name]) => name))
}

export type VariableRow = { variable: Variable, depth: number, isOpen: boolean }

/** The variables as the panel lists them: children only under an open row. */
export function variableRows(variables: Variable[], open: ReadonlySet<string>, depth = 0): VariableRow[] {
  return variables.flatMap((variable) => {
    const isOpen = Boolean(variable.children) && open.has(variable.fullName)
    return [{ variable, depth, isOpen }, ...(isOpen ? variableRows(variable.children!, open, depth + 1) : [])]
  })
}

/** Seconds as the bar shows them: 9:07. */
export const clockTime = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
