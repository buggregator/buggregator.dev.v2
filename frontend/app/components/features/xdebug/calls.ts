// The tree of a recorded request (recorded-request.json: a real .xt.gz, read
// back from /api/xdebug-traces/{uuid}/tree).
export type Call = {
  id: number
  name: string
  at: string
  inclusiveUs: number
  selfUs: number
  memory: number
  // The project's own code, not a function of PHP.
  isUser: boolean
  args?: string[]
  result?: string
  // The file a `require` took.
  included?: string
  calls?: Call[]
}
export type RecordedRequest = { duration: string, count: number, peakMemory: string, calls: Call[] }
export type CallRow = { call: Call, depth: number, isOpen: boolean }

/** The rows on screen: calls of an open row stand under it. */
export function callRows(calls: Call[], open: ReadonlySet<number>, depth = 0): CallRow[] {
  return calls.flatMap((call) => {
    const isOpen = Boolean(call.calls) && open.has(call.id)
    return [{ call, depth, isOpen }, ...(isOpen ? callRows(call.calls!, open, depth + 1) : [])]
  })
}

/** Calls whose function or file has the text, and the callers to open to see them. */
export function findCalls(calls: Call[], text: string, callers: number[] = []): { found: number[], callers: number[] } {
  const query = text.trim().toLowerCase()
  if (!query) return { found: [], callers: [] }
  const result = { found: [] as number[], callers: [] as number[] }
  for (const call of calls) {
    if (`${call.name} ${call.at}`.toLowerCase().includes(query)) {
      result.found.push(call.id)
      result.callers.push(...callers)
    }
    const inside = findCalls(call.calls ?? [], text, [...callers, call.id])
    result.found.push(...inside.found)
    result.callers.push(...inside.callers)
  }
  return { found: result.found, callers: [...new Set(result.callers)] }
}

/** The calls from the root down to the first one with this name. */
export function pathTo(calls: Call[], name: string): number[] {
  for (const call of calls) {
    if (call.name === name) return [call.id]
    const path = pathTo(call.calls ?? [], name)
    if (path.length) return [call.id, ...path]
  }
  return []
}

export const callName = (name: string) => name.replace(/^\{closure.*/, '{closure}')

export function callTime(us: number): string {
  if (us <= 0) return '0 ms'
  return us < 1000 ? `${us} µs` : `${(us / 1000).toFixed(1)} ms`
}

export function callMemory(bytes: number): string {
  if (!bytes) return '0 B'
  const size = Math.abs(bytes)
  return `${bytes > 0 ? '+' : '−'}${size < 1024 ? `${size} B` : `${(size / 1024).toFixed(1)} KB`}`
}
