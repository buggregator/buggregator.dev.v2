import type { SiteIconName } from '~/data/feature-icons'

// Which MCP tools an assistant gets, by the two settings of the server, and
// the search over them.

export type McpTool = {
  name: string
  // Changes data, sends a request or drives a debug session.
  changes?: boolean
  // Only there while the Xdebug proxy is on.
  needsXdebugProxy?: boolean
}
export type McpToolArea = { title: string, icon: SiteIconName, tools: McpTool[] }
export type McpSettings = { isReadOnly: boolean, hasXdebugProxy: boolean }

export type ShownTool = McpTool & { isRemoved: boolean, isFound: boolean }
export type ShownArea = Omit<McpToolArea, 'tools'> & { tools: ShownTool[], count: number }

// Words of the visitor that are not in the names of the tools.
const ALIASES: Record<string, string[]> = {
  mail: ['smtp'],
  email: ['smtp'],
  ai: ['genai'],
  llm: ['genai'],
  error: ['sentry'],
  errors: ['sentry'],
  slow: ['profiler', 'trace'],
}

/** Does the name have every word of the search? An empty search finds nothing. */
export function matchesSearch(name: string, search: string): boolean {
  const words = search.toLowerCase().match(/[a-z0-9]+/g) ?? []
  return words.length > 0 && words.every(word => (ALIASES[word] ?? [word]).some(part => name.includes(part)))
}

/** The areas as the page draws them: removed tools stay visible, crossed out. */
export function shownAreas(areas: McpToolArea[], { isReadOnly, hasXdebugProxy }: McpSettings, search = ''): ShownArea[] {
  return areas.map((area) => {
    const tools = area.tools
      .filter(tool => hasXdebugProxy || !tool.needsXdebugProxy)
      .map((tool) => {
        const isRemoved = isReadOnly && Boolean(tool.changes)
        return { ...tool, isRemoved, isFound: !isRemoved && matchesSearch(tool.name, search) }
      })
    return { ...area, tools, count: tools.filter(tool => !tool.isRemoved).length }
  })
}

export const countTools = (areas: ShownArea[]) => areas.reduce((sum, area) => sum + area.count, 0)
export const countFound = (areas: ShownArea[]) => areas.reduce((sum, area) => sum + area.tools.filter(tool => tool.isFound).length, 0)
