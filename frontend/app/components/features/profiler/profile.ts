// The numbers of /features/profiler: four profiles of one page, its call
// graph, the comparison of two runs and one profile of the Sentry SDK, in
// profiles.json as server 2.23.0 answered them (#12112). Times are in ms.

export type Call = { name: string, start: number, ms: number, calls: number, color: string, children: Call[] }
/** One per position of the two switches. */
export type RunId = 'none' | 'orders' | 'formatter' | 'both'
export type Runs = Record<RunId, Call>
export type ProfiledFunction = { name: string, calls: number, total: number, own: number }
export type GraphNode = {
  id: number
  name: string
  percent: number
  ms: number
  calls: number
  color: string
  textColor: string
  x: number
  y: number
  width: number
  height: number
}
export type CallGraph = { width: number, height: number, nodes: GraphNode[], edges: Array<{ from: number, to: number }> }
/** Before and after. */
export type Pair = [number, number]
export type ComparedFunction = { name: string, time: Pair, calls: Pair, memory: Pair }
export type Look = { at: number, stack: string[] }
export type ProfileSet = {
  runs: Runs
  functions: ProfiledFunction[]
  graph: CallGraph
  comparison: ComparedFunction[]
  looks: Look[]
}

export const formatMs = (ms: number) => `${ms.toFixed(1)} ms`
export const formatCount = (n: number) => n.toLocaleString('en-US')

/** What one call took on average. */
export function formatCallTime(ms: number, calls: number): string {
  const us = ms * 1000 / calls
  return us < 1000 ? `${us.toFixed(1)} µs` : formatMs(us / 1000)
}

export function formatMemory(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(2)} MB`
  return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`
}

export type Fixes = readonly [orders: boolean, formatter: boolean]

export function runOf([orders, formatter]: Fixes): RunId {
  if (orders) return formatter ? 'both' : 'orders'
  return formatter ? 'formatter' : 'none'
}

/** What one fix takes off the page while the other one stays as it is. */
export function savedBy(runs: Runs, fixes: Fixes, fix: 0 | 1): number {
  const without: Fixes = fix === 0 ? [false, fixes[1]] : [fixes[0], false]
  const withFix: Fixes = fix === 0 ? [true, fixes[1]] : [fixes[0], true]
  return runs[runOf(without)].ms - runs[runOf(withFix)].ms
}

export type Bar = Omit<Call, 'children'> & { key: string, depth: number, caller?: string, own: number }

/**
 * The bars of a flame chart, row by row; in a row by name. The order is the
 * same in every run, so a bar that stays is never moved in the page: it keeps
 * its focus and its width runs on.
 */
export function barsOf(root: Call): Bar[] {
  const bars: Bar[] = []
  const add = ({ children, ...call }: Call, depth: number, caller?: string) => {
    const own = call.ms - children.reduce((sum, c) => sum + c.ms, 0)
    bars.push({ ...call, key: `${depth} ${call.name}`, depth, caller, own: Math.max(0, Number(own.toFixed(3))) })
    for (const child of children) add(child, depth + 1, call.name)
  }
  add(root, 0)
  return bars.sort((a, b) => a.depth - b.depth || (a.name < b.name ? -1 : 1))
}

export const functionIn = (bars: Bar[], name: string) => bars.find(b => b.name === name)

/** Marks of the ruler over `width` ms; none where its label would not fit. */
export function ticksOf(width: number): number[] {
  const step = width > 100 ? 40 : width > 50 ? 10 : 5
  return Array.from({ length: Math.floor((width - step * 0.35) / step) + 1 }, (_, i) => i * step)
}

export type TopOrder = 'total' | 'own'

export const topFunctions = (functions: ProfiledFunction[], order: TopOrder, count: number) =>
  [...functions].sort((a, b) => b[order] - a[order] || b.total - a.total).slice(0, count)

const slowest = (graph: CallGraph, ids: number[]) =>
  graph.nodes.filter(n => ids.includes(n.id)).sort((a, b) => b.ms - a.ms)[0]?.id

/** From the start of the request to `id`, through the callers that took most. */
export function pathTo(graph: CallGraph, id: number): number[] {
  const caller = slowest(graph, graph.edges.filter(e => e.to === id).map(e => e.from))
  return caller === undefined ? [id] : [...pathTo(graph, caller), id]
}

/** From the start of the request down, each time to the slowest call. */
export function hottestPath(graph: CallGraph): number[] {
  const path: number[] = []
  let next = graph.nodes.find(n => !graph.edges.some(e => e.to === n.id))?.id
  while (next !== undefined) {
    const id: number = next
    path.push(id)
    next = slowest(graph, graph.edges.filter(e => e.from === id).map(e => e.to))
  }
  return path
}

export type Change = { text: string, kind?: 'better' | 'worse' }

/** Less is better: time, calls and memory. Under 2 % is noise. */
export function changeOf([before, after]: Pair): Change {
  if (before === after) return { text: 'no change' }
  if (before === 0) return { text: 'new', kind: 'worse' }
  const percent = (after - before) / before * 100
  if (Math.abs(percent) < 2) return { text: 'about the same' }
  return percent < 0
    ? { text: `−${Number((-percent).toFixed(1))} %`, kind: 'better' }
    : { text: `+${percent.toFixed(0)} %`, kind: 'worse' }
}
