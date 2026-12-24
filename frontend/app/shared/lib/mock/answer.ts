import { foundValues, pathSegments, type MockCall, type MockMatch, type MockRule, type RuleOutcome } from './match.ts'

// What the caller gets, and the words for what each rule said.

/** A path segment as the server reads it; a lone «%» stays as typed. */
function decoded(segment: string): string {
  try {
    return decodeURIComponent(segment)
  }
  catch {
    return segment
  }
}

/** The `{id}` in a typed end of an address; `fits` is false when it is empty or more than one segment. */
export function typedId(text: string): { id: string, fits: boolean } {
  const id = decoded(text.split(/[?#]/)[0]!)
  return { id, fits: id !== '' && !id.includes('/') }
}

/** The body with `{{ path "id" | json }}` filled from the call. */
export function filledBody(rule: MockRule, call: MockCall): string {
  const names = pathSegments(rule.path)
  const values = pathSegments(call.path)
  return rule.body.replace(/\{\{ path "(\w+)" \| json \}\}/g, (_, name: string) =>
    JSON.stringify(decoded(values[names.indexOf(`{${name}}`)] ?? '')))
}

export type MockAnswer = { status: number, body: string }

export function answerOf(rules: MockRule[], call: MockCall, { hit }: MockMatch): MockAnswer {
  const rule = rules[hit]
  if (rule) return { status: rule.status, body: filledBody(rule, call) }
  return { status: 404, body: JSON.stringify({ error: `no mock rule matched ${call.method} ${call.path.split('?')[0]}` }) }
}

/** Why the rule did or did not answer, in a few words. */
export function outcomeText(outcome: RuleOutcome, rule: MockRule, call: MockCall): string {
  if (outcome === 'disabled') return 'turned off'
  if (outcome === 'path') return 'another path'
  if (outcome === 'method') return `wants ${rule.method}, got ${call.method}`
  if (outcome === 'later') return 'not asked'
  if (outcome === 'hit') return 'answers'
  const { op, name } = outcome
  if (op === 'not_exists') return `${name} is there`
  const [value] = foundValues(outcome, call)
  if (op === 'exists' || value === undefined) return `no ${name}`
  return `${name} is ${typeof value === 'string' ? value : JSON.stringify(value)}`
}

/** `list` with the item moved one place up (-1) or down (1). */
export function moved<T>(list: readonly T[], from: number, by: -1 | 1): T[] {
  const to = from + by
  const next = [...list]
  if (to < 0 || to >= list.length) return next
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}
