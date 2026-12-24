// The rule matching of the mock server (modules/httpdumps/mock.go and
// mock_conditions.go, 2.23.0), as far as /features/mock-server uses it: taken
// as it is from the design (#12111, lab/mock/engine.js), where it was compared
// with the server. tests/mock-server.test.ts keeps the server's answers.
// Not in it: projects, big whole numbers, repeated headers.

export type MockCondition = { in: 'header' | 'body', name: string, op: 'equals' | 'not_equals' | 'exists' | 'not_exists', value: string }

export type MockRule = {
  name: string
  method: string
  path: string
  conditions: MockCondition[]
  status: number
  body: string
  delayMs?: number
  enabled: boolean
}

export type MockCall = { method: string, path: string, headers: Record<string, string>, body: string }

/** What a rule said to the call; a condition: the first one that failed. */
export type RuleOutcome = 'path' | 'method' | 'disabled' | 'hit' | 'later' | MockCondition

/** A rule with this path that missed by one thing, as the server names it. */
export type CloseRule = { index: number, reason: 'disabled' | 'method' | 'conditions', detail?: string }

export type MockMatch = { hit: number, outcomes: RuleOutcome[], close: CloseRule[] }

export const pathSegments = (path: string) => path.split('?')[0]!.split('/').filter(Boolean)

function pathFits(pattern: string, path: string): boolean {
  const wanted = pathSegments(pattern)
  const got = pathSegments(path)
  for (const [i, segment] of wanted.entries()) {
    if (segment === '*') return true
    if (i >= got.length) return false
    if (/^\{.*\}$/.test(segment)) continue
    if (segment !== got[i]) return false
  }
  return wanted.length === got.length
}

/** The values at a path of a JSON body; `*` is any item of a list. */
function bodyValues(value: unknown, keys: string[]): unknown[] {
  if (!keys.length) return [value]
  const [key, ...rest] = keys as [string, ...string[]]
  if (Array.isArray(value)) {
    if (key === '*') return value.flatMap(item => bodyValues(item, rest))
    const item = (value as unknown as Record<string, unknown>)[key]
    return item !== undefined ? bodyValues(item, rest) : []
  }
  if (value && typeof value === 'object' && Object.hasOwn(value, key)) {
    return bodyValues((value as Record<string, unknown>)[key], rest)
  }
  return []
}

function sameValue(value: unknown, wanted: string): boolean {
  if (typeof value === 'string') return value === wanted
  if (typeof value === 'number') return wanted.trim() !== '' && value === Number(wanted)
  if (value === null) return wanted.trim() === 'null'
  if (typeof value === 'boolean') return String(value) === wanted.trim()
  return JSON.stringify(value) === wanted
}

/** What the call has where the condition looks. */
export function foundValues({ in: place, name }: MockCondition, call: MockCall): unknown[] {
  if (place === 'header') {
    const header = Object.entries(call.headers).find(([key]) => key.toLowerCase() === name.toLowerCase())
    return header ? [header[1]] : []
  }
  try {
    return bodyValues(JSON.parse(call.body), name.split('.'))
  }
  catch {
    return []
  }
}

function conditionHolds(condition: MockCondition, call: MockCall): boolean {
  const found = foundValues(condition, call)
  if (condition.op === 'exists') return found.length > 0
  if (condition.op === 'not_exists') return !found.length
  const isEqual = found.some(value => sameValue(value, condition.value))
  return condition.op === 'not_equals' ? !isEqual : isEqual
}

const methodFits = (rule: MockRule, call: MockCall) => rule.method === 'ANY' || rule.method === call.method
const failedCondition = (rule: MockRule, call: MockCall) => rule.conditions.find(c => !conditionHolds(c, call))

function outcomeOf(rule: MockRule, call: MockCall): RuleOutcome {
  if (!rule.enabled) return 'disabled'
  if (!pathFits(rule.path, call.path)) return 'path'
  if (!methodFits(rule, call)) return 'method'
  return failedCondition(rule, call) ?? 'hit'
}

function closeRule(rule: MockRule, index: number, call: MockCall): CloseRule[] {
  if (!pathFits(rule.path, call.path)) return []
  const missed: CloseRule[] = []
  if (!rule.enabled) missed.push({ index, reason: 'disabled' })
  if (!methodFits(rule, call)) missed.push({ index, reason: 'method' })
  const failed = failedCondition(rule, call)
  if (failed) missed.push({ index, reason: 'conditions', detail: `${failed.in} ${failed.name} ${failed.op}` })
  return missed.length === 1 ? missed : []
}

const MOST_CLOSE_RULES = 5

/** The first enabled rule that fits answers; `hit` is -1 when none does. */
export function matchCall(rules: MockRule[], call: MockCall): MockMatch {
  let hit = -1
  const outcomes = rules.map((rule, i): RuleOutcome => {
    if (hit >= 0) return 'later'
    const outcome = outcomeOf(rule, call)
    if (outcome === 'hit') hit = i
    return outcome
  })
  const close = hit >= 0 ? [] : rules.flatMap((rule, i) => closeRule(rule, i, call)).slice(0, MOST_CLOSE_RULES)
  return { hit, outcomes, close }
}
