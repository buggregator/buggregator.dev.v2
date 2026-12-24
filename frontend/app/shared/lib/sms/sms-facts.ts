import { countParts, plainVersion, type PlainText, type SmsParts } from './sms-parts.ts'

// What the text of an SMS tells for sure. The same rules as the app (frontend
// master, src/entities/sms/lib/sms-facts.ts); the sender kinds are left out,
// the page has one sender.

export type SmsCode = {
  value: string
  // Where the reader meets it first.
  at: number
}

export type SmsFacts = {
  count: SmsParts
  plain: PlainText | null
  code: SmsCode | null
  links: string[]
  // Variables the app left in the text: {{ name }}, ${name}.
  unfilled: string[]
}

export type TextSpan = { start: number, end: number }

// Bounded, so that a long text of open braces stays quick to read.
const UNFILLED = /\{\{[^{}\n]{1,80}\}\}|\$\{[^{}\n]{1,80}\}/g
const LINK = /https?:\/\/[^\s<>"]+/gi
const LINK_TAIL = new Set('.,;:!?)]}»\'’”')
const DIGITS = /\b\d{4,8}\b/g
const CODE_WORD = /(?<!\p{L})(?:(?:pass)?codes?|pins?|otp|passwords?|код(?:а|у|ом|е|ы)?|парол(?:ь|я|ю|ем|е|и))(?!\p{L})/giu
const SITE_LINE = /(?:^|\n)@([a-z0-9.-]+) #(\w+)(?: @[a-z0-9.-]+)?\s*$/i

const spansOf = (text: string, pattern: RegExp): TextSpan[] =>
  [...text.matchAll(pattern)].map(m => ({ start: m.index, end: m.index + m[0].length }))

const withoutTail = (text: string, end: number) => {
  let last = end
  while (LINK_TAIL.has(text[last - 1]!)) last--
  return last
}

export const linkSpans = (text: string): TextSpan[] =>
  spansOf(text, LINK).map(({ start, end }) => ({ start, end: withoutTail(text, end) }))

/** Whole numbers only: 1234 is not in 0041234567890. */
export const numberSpans = (text: string, value?: string): TextSpan[] =>
  spansOf(text, DIGITS).filter(n => value === undefined || text.slice(n.start, n.end) === value)

const distance = (a: TextSpan, b: TextSpan) => Math.max(a.start - b.end, b.start - a.end, 0)

/** The number closest to a word. Both lists are in the order of the text. */
const nearestTo = (words: TextSpan[], numbers: TextSpan[]): TextSpan => {
  let best = numbers[0]!
  let bestDistance = Infinity
  let w = 0
  for (const n of numbers) {
    while (w + 1 < words.length && distance(n, words[w + 1]!) <= distance(n, words[w]!)) w++
    const d = distance(n, words[w]!)
    if (d < bestDistance) [best, bestDistance] = [n, d]
  }
  return best
}

const withoutLinks = (text: string) =>
  linkSpans(text).reduceRight((t, { start, end }) => t.slice(0, start) + ' '.repeat(end - start) + t.slice(end), text)

// An order number is digits too: a code needs its word in the text, and of
// several numbers the one nearest to the word is taken.
const findCode = (text: string): SmsCode | null => {
  const words = spansOf(text, CODE_WORD)
  if (!words.length) return null
  const numbers = numberSpans(withoutLinks(text))
  if (!numbers.length) return null

  const siteCode = SITE_LINE.exec(text)?.[2] ?? ''
  const valueOf = (n: TextSpan) => text.slice(n.start, n.end)
  const value = valueOf(numbers.find(n => valueOf(n) === siteCode) ?? nearestTo(words, numbers))
  return { value, at: numbers.find(n => valueOf(n) === value)!.start }
}

export const smsFacts = (text: string): SmsFacts => {
  const count = countParts(text)
  const textOf = ({ start, end }: TextSpan) => text.slice(start, end)
  return {
    count,
    plain: plainVersion(text, count),
    code: findCode(text),
    links: linkSpans(text).map(textOf),
    unfilled: [...new Set(spansOf(text, UNFILLED).map(textOf))],
  }
}

/** Plain characters would make the SMS cheaper. */
export const savesParts = ({ plain, count }: SmsFacts) => !!plain && plain.parts < count.parts
