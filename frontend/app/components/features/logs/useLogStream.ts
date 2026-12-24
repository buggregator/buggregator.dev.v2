import { countLevels, countSources, filterLogs, NO_FILTERS, searchTerms, type LogFilters, type LogLevel, type LogLine } from './log-stream'
import { tellLogs } from './log-story'

/**
 * The drawn Logs screen: its filters, the found lines with their counts, and
 * the one open line. Owns the filters and the open line; the lines stay the
 * caller's.
 */
export function useLogStream(lines: LogLine[]) {
  const filters = reactive<LogFilters>({ ...NO_FILTERS, levels: [] })
  const openLine = shallowRef<LogLine | null>(null)

  const shown = computed(() => filterLogs(lines, filters))
  const terms = computed(() => searchTerms(filters.search))
  const sourceCounts = computed(() => countSources(lines, filters))
  const levelCounts = computed(() => countLevels(lines, filters))
  const told = computed(() => tellLogs(shown.value, filters))
  const isFiltered = computed(() => Boolean(filters.search || filters.traceId || filters.levels.length || filters.source !== 'all'))

  function setSearch(search: string) {
    filters.search = search
    openLine.value = null
  }

  function toggleLevel(level: LogLevel) {
    filters.levels = filters.levels.includes(level) ? filters.levels.filter(l => l !== level) : [...filters.levels, level]
  }

  function toggleLine(line: LogLine) {
    openLine.value = openLine.value === line ? null : line
  }

  /** Every filter off but the given ones. */
  function reset(change: Partial<LogFilters> = {}) {
    Object.assign(filters, NO_FILTERS, { levels: [] }, change)
    openLine.value = null
  }

  return { filters, shown, terms, sourceCounts, levelCounts, told, isFiltered, openLine, setSearch, toggleLevel, toggleLine, reset }
}
