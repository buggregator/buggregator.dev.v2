import { PHONES, PHONE_SYSTEMS, lockedText, type NoteCuts, type NotificationState, type PhoneOs } from './phone.ts'
import { linkSpans, numberSpans, savesParts, type SmsFacts } from './sms-facts.ts'
import { invisibleName, readerLength } from './sms-parts.ts'

// What the page says about an SMS: the line under the notification and the
// strip of facts. Characters of the SMS come apart (`code`), never as HTML.

export type Tone = 'ok' | 'warn'
export type Verdict = { text: string, mark?: { tone: Tone, text: string } }
export type Words = Array<string | { code: string }>
export type FactRow = { key: 'length' | 'encoding' | 'code' | 'link' | 'sender', title: string, value: string, tone?: Tone, text: Words }

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Is the span seen before the notification ends? */
const isSeen = (end: number, cut: number) => end <= cut

const shortVerdict = (text: string, { code, links }: SmsFacts, cut: number | undefined): Verdict => {
  if (cut === undefined) return { text: '' }
  const said = cut >= text.length
    ? 'The whole text fits.'
    : `About ${readerLength(text.slice(0, cut))} of ${readerLength(text)} characters fit.`
  if (code) {
    return isSeen(code.at + code.value.length, cut)
      ? { text: said, mark: { tone: 'ok', text: 'The code is visible' } }
      : { text: said, mark: { tone: 'warn', text: 'The code is cut off' } }
  }
  const link = links[0]
  if (link && !isSeen(text.indexOf(link) + link.length, cut)) return { text: said, mark: { tone: 'warn', text: 'The link is cut off' } }
  return { text: said }
}

/** The line under the notification. */
export const noteVerdict = (text: string, facts: SmsFacts, os: PhoneOs, state: NotificationState, cuts: NoteCuts): Verdict => {
  if (!text) return { text: 'Nothing to show.' }
  if (state === 'full') return { text: 'Opened: the whole text.' }
  if (state === 'locked') return { text: lockedText(os, facts) ? 'A locked phone hides the text.' : 'The text is shown.' }
  return shortVerdict(text, facts, cuts[os])
}

const lengthRow = ({ count }: SmsFacts): FactRow => {
  const row = { key: 'length', title: 'Length' } as const
  if (!count.parts) return { ...row, value: 'Empty', text: ['Type a text to count its parts.'] }
  // «€» and a few others take two places each, so the sum needs both numbers.
  const size = plural(count.characters, 'character') + (count.units === count.characters ? '' : `, sent as ${count.units}`)
  return count.parts > 1
    ? { ...row, value: plural(count.parts, 'part'), tone: 'warn', text: [`${size}, ${count.perPart} fit in one part.`] }
    : { ...row, value: '1 part', text: [`${size}. ${count.perPart} fit in one part, ${count.left} left.`] }
}

const encodingRow = (facts: SmsFacts): FactRow => {
  const { count, plain } = facts
  const row = { key: 'encoding', title: 'Encoding' } as const
  if (!count.parts) return { ...row, value: 'None', text: ['Nothing to encode.'] }
  if (!count.unicode) return { ...row, value: 'GSM-7', text: ['Every character is in the basic SMS alphabet.'] }
  const named = count.foreign.slice(0, 3).flatMap((c, i): Words => {
    const name = invisibleName(c)
    return [...(i ? [', '] : []), name ?? { code: c }]
  })
  const more = count.foreign.length > 3 ? ` and ${count.foreign.length - 3} more` : ''
  const saved = savesParts(facts) ? ` With plain ones: ${plural(plain!.parts, 'part')}.` : ''
  return { ...row, value: 'Unicode', tone: saved ? 'warn' : undefined, text: ['Because of ', ...named, `${more}.${saved}`] }
}

const codeRow = ({ code }: SmsFacts, cuts: NoteCuts): FactRow => {
  const row = { key: 'code', title: 'Code' } as const
  if (!code) return { ...row, value: 'No code', text: ['No word like code, PIN or OTP next to digits.'] }
  const measured = PHONE_SYSTEMS.filter(os => cuts[os] !== undefined)
  if (!measured.length) return { ...row, value: code.value, text: [''] }
  const cutOn = measured.filter(os => !isSeen(code.at + code.value.length, cuts[os]!))
  return cutOn.length
    ? { ...row, value: code.value, tone: 'warn', text: [`Cut off in the notification on ${cutOn.map(os => PHONES[os].name).join(' and ')}.`] }
    : { ...row, value: code.value, tone: 'ok', text: ['Visible in the notification on both phones.'] }
}

const linkRow = ({ links }: SmsFacts): FactRow => {
  const row = { key: 'link', title: 'Link' } as const
  if (!links.length) return { ...row, value: 'No link', text: ['Nothing to open in this text.'] }
  return links.some(l => /^http:/i.test(l))
    ? { ...row, value: plural(links.length, 'link'), tone: 'warn', text: ['Opens over http, without encryption.'] }
    : { ...row, value: plural(links.length, 'link'), text: ['Opens over https.'] }
}

const senderRow = (sender: string): FactRow => ({
  key: 'sender',
  title: 'Sender',
  value: sender,
  text: [`A name, ${sender.length} of 11 characters. Nobody can reply to it.`],
})

export const factRows = (facts: SmsFacts, cuts: NoteCuts, sender: string): FactRow[] =>
  [lengthRow(facts), encodingRow(facts), codeRow(facts, cuts), linkRow(facts), senderRow(sender)]

export type BubblePiece = { text: string, mark?: 'code' | 'link' }

/** The open message split for drawing: the code and the links are underlined. */
export const bubblePieces = (text: string, { code }: SmsFacts): BubblePiece[] => {
  const links = linkSpans(text)
  const inLink = (at: number) => links.some(l => l.start <= at && at < l.end)
  const marks = [
    ...links.map(l => ({ ...l, mark: 'link' as const })),
    ...(code ? numberSpans(text, code.value) : []).filter(n => !inLink(n.start)).map(n => ({ ...n, mark: 'code' as const })),
  ].sort((a, b) => a.start - b.start)

  const pieces: BubblePiece[] = []
  let at = 0
  for (const { start, end, mark } of marks) {
    if (start > at) pieces.push({ text: text.slice(at, start) })
    pieces.push({ text: text.slice(start, end), mark })
    at = end
  }
  if (at < text.length) pieces.push({ text: text.slice(at) })
  return pieces
}

export type SmsPart = { units: number, perPart: number, pieces: Array<{ text: string, marked: boolean }> }

/** The paid parts of a text; the characters at `marked` places stand out. */
export const smsParts = (text: string, { count }: SmsFacts, marked: number[]): SmsPart[] => {
  const borders = [0, ...count.starts, text.length]
  return borders.slice(1).map((end, i) => {
    const start = borders[i]!
    const cuts = [start, ...marked.filter(m => m >= start && m < end).flatMap(m => [m, m + 1]), end]
    const pieces = cuts.slice(1)
      .map((to, n) => ({ text: text.slice(cuts[n], to), marked: marked.includes(cuts[n]!) && to === cuts[n]! + 1 }))
      .filter(p => p.text)
    return { units: Math.round((count.fill[i] ?? 0) * count.perPart), perPart: count.perPart, pieces }
  })
}
