import { filterTraces, mainSpan, NO_FILTERS, spanTree, type Trace, type TraceFilters } from './trace'

/**
 * The drawn Traces page: its filters, the open trace and the chosen span.
 * Owns all three; the open trace stays open as long as the filters show it.
 */
export function useTraceBrowser(traces: Trace[]) {
  const filters = reactive<TraceFilters>({ ...NO_FILTERS })
  const shown = computed(() => filterTraces(traces, filters))

  const trace = shallowRef(shown.value[0]!)
  const rows = computed(() => spanTree(trace.value.spans))
  const spanId = ref(mainSpan(rows.value).id)
  const span = computed(() => rows.value.find(row => row.id === spanId.value) ?? mainSpan(rows.value))

  function openTrace(id: string) {
    trace.value = traces.find(t => t.id === id) ?? trace.value
    spanId.value = mainSpan(rows.value).id
  }

  function openSpan(id: string) {
    spanId.value = id
  }

  function setFilters(change: Partial<TraceFilters>) {
    Object.assign(filters, change)
    const [first] = shown.value
    if (first && !shown.value.includes(trace.value)) openTrace(first.id)
  }

  const resetFilters = () => setFilters({ ...NO_FILTERS, sort: filters.sort })

  return { filters, shown, trace, rows, span, openTrace, openSpan, setFilters, resetFilters }
}
