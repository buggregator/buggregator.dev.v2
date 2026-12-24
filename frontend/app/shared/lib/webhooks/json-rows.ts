export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

// One line of a printed JSON. A line with a `path` holds a value to pick.
export type JsonRow = { depth: number, key?: string, text: string, comma: string } & ({ path: string, value: JsonValue } | { path?: undefined })

const LONGEST = 92
const isName = (key: string) => /^[A-Za-z_$][\w$]*$/.test(key)

function shortText(value: JsonValue) {
  const text = JSON.stringify(value)
  return text.length > LONGEST ? `${text.slice(0, LONGEST - 4)}…"` : text
}

function childPath(path: string, key: string, isArray: boolean) {
  if (isArray) return `${path}[${key}]`
  if (!isName(key)) return `${path}['${key}']`
  return path ? `${path}.${key}` : key
}

/** JSON line by line, each value with its path as JavaScript and n8n write it. */
export function jsonRows(value: JsonValue, path = '', depth = 0, key?: string, comma = ''): JsonRow[] {
  const isArray = Array.isArray(value)
  const [open, close] = isArray ? ['[', ']'] : ['{', '}']
  if (value === null || typeof value !== 'object') return [{ depth, key, text: shortText(value), comma, path, value }]
  const entries = Object.entries(value) as Array<[string, JsonValue]>
  if (!entries.length) return [{ depth, key, text: open + close, comma }]
  return [
    { depth, key, text: open, comma: '' },
    ...entries.flatMap(([k, v], i) => jsonRows(v, childPath(path, k, isArray), depth + 1, isArray ? undefined : k, i < entries.length - 1 ? ',' : '')),
    { depth, text: close, comma },
  ]
}

const LONGEST_MESSAGE = 140

/** The line for a chat: the project in front, on one line, not too long. */
export function chatLine(project: string, value: JsonValue) {
  const text = String(value).replace(/\s*\r?\n\s*/g, ' ').trim()
  return `${project}: ${text.length > LONGEST_MESSAGE ? `${text.slice(0, LONGEST_MESSAGE - 3)}…` : text}`
}
