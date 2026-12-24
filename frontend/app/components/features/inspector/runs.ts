// The export of /features/inspector: 12 stored runs of one Laravel command
// (memory_limit=128M), and an invoice request before and after its PDF got a
// name. Measured on 2.23.0 (#12159): replace all runs together or none.
export type LoadWay = 'get' | 'chunk' | 'cursor'
/** Start in ms, length in ms, type. */
export type Segment = [start: number, ms: number, type: string]
export type Run = { ms: number, peak: number, result: string, segments: Segment[] }
export type RunSet = { exports: Record<LoadWay, Run[]>, invoice: { unnamed: Run, named: Run } }

export const LIMIT_MB = 128
export const ORDER_COUNTS = [1000, 10000, 20000, 50000]
export const LOAD_WAYS: { value: LoadWay, label: string, color: string }[] = [
  { value: 'get', label: 'get()', color: 'var(--err)' },
  { value: 'chunk', label: 'chunkById()', color: 'var(--link)' },
  { value: 'cursor', label: 'cursor()', color: 'var(--ok)' },
]

/** 50000 → «50 000», the space does not break. */
export const formatCount = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00A0')

export type LitLine = { text: string, isLit?: boolean }

const LOAD_CODE: Record<LoadWay, string[]> = {
  get: ['  $orders->get()->each($write);'],
  chunk: ['  $orders->chunkById(1000,', '    fn ($part) => $part->each($write));'],
  cursor: ['  $orders->cursor()->each($write);'],
}

export const exportCode = (way: LoadWay, count: number): LitLine[] => [
  { text: '// php artisan orders:export' },
  { text: `$orders = Order::where('id', '<=', ${count});` },
  ...LOAD_CODE[way].map(text => ({ text, isLit: true })),
]

const OUT_OF_MEMORY = 'Allowed memory size of 134217728 bytes exhausted'

/** What happened in a run; `code` in backticks. */
export function runStory(way: LoadWay, countIndex: number, run: Run): string {
  if (run.result === 'error') return `PHP stopped the export. The run still arrives, with the error and the memory it had reached: \`${OUT_OF_MEMORY}\``
  if (way === 'get') return `One query, then ${formatCount(ORDER_COUNTS[countIndex]!)} models at once in memory.${countIndex === 0 ? ' With so few orders nobody notices.' : ''}`
  if (way === 'chunk') return `${run.segments.length} queries, never more than 1000 models at a time. The peak stays where it is.`
  return 'One query, one model at a time. The least memory of the three.'
}

const percentOf = (ms: number, run: Run) => ms / run.ms * 100

export type SegmentBar = { type: string, left: number, width: number, label?: string, isLabelLeft: boolean }

/** Bars in percent of the run; up to three rows have room for words. */
export function segmentBars(run: Run): SegmentBar[] {
  return run.segments.map(([start, ms, type]) => {
    const left = percentOf(start, run)
    const width = percentOf(ms, run)
    const label = type === 'exception' ? 'out of memory' : `${type}, ${ms} ms`
    return { type, left, width, label: run.segments.length <= 3 ? label : undefined, isLabelLeft: left + width > 60 }
  })
}

/** The timeline of the hero has one height for 1 and for 51 rows. */
export const TIMELINE_HEIGHT = 160
export const rowHeight = (rows: number) => rows > 12 ? Math.max(3, Math.min(20, (TIMELINE_HEIGHT - 4) / rows)) : Math.min(26, TIMELINE_HEIGHT / rows)

export const ticksOf = (ms: number, count = 5) => Array.from({ length: count }, (_, i) => Math.round(ms * i / count))

/** The chart of peaks, in the units of its viewBox. */
export const CHART = { width: 424, height: 178, left: 44, right: 414, bottom: 150 }
export const chartX = (orders: number) => CHART.left + orders / 50000 * (CHART.right - CHART.left)
export const chartY = (mb: number) => CHART.bottom - mb / 140 * 138
export const chartPoints = (runs: Run[]) => runs.map((run, i) => ({ x: chartX(ORDER_COUNTS[i]!), y: chartY(run.peak) }))

/** Between the HTTP call and the view nothing is reported. */
export function unnamedStretch(run: Run) {
  const [callStart, callMs] = run.segments[1]!
  const from = callStart + callMs
  const ms = run.segments.at(-1)![0] - from
  return { ms, left: percentOf(from, run), width: percentOf(ms, run) }
}
