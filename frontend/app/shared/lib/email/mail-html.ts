// The mails of /features/email-testing: what goes into the preview frame, the
// newsletter with any number of products, and where Gmail cuts it.

export type NewsletterParts = { head: string, product: string, foot: string }
export type Product = { key: string, name: string, price: string }

/** The place of the pictures a mail carries as `cid:` parts. */
export const MAIL_ART = '/features/email'

const SCROLLBAR = '<style>html{scrollbar-width:thin;scrollbar-color:#c9bfa9 transparent}</style>'

/** The document of a preview frame: pictures from the site, links that lead nowhere. */
export const previewDocument = (html: string) =>
  SCROLLBAR + html.replace(/src="cid:(\w+)"/g, `src="${MAIL_ART}/$1.svg"`).replace(/<a href=/g, '<a data-href=')

const bytes = (text: string) => new TextEncoder().encode(text).length

/** One product of the newsletter, `index` from 0; the products repeat. */
const productHtml = ({ product }: NewsletterParts, products: readonly Product[], index: number) => {
  const values: Record<string, string> = { ...products[index % products.length]!, n: String(index + 1) }
  return product.replace(/\{(\w+)\}/g, (_, key: string) => values[key]!)
}

export const newsletterHtml = (parts: NewsletterParts, products: readonly Product[], count: number) =>
  parts.head + Array.from({ length: count }, (_, i) => productHtml(parts, products, i)).join('') + parts.foot

/** Gmail shows this much of the HTML and hides the rest behind a link. */
export const GMAIL_LIMIT_KB = 102
const GMAIL_LIMIT = GMAIL_LIMIT_KB * 1024

export type Clip = {
  kb: number
  isCut: boolean
  /** Products a reader sees in full. */
  shown: number
  /** Products that still fit under the limit. */
  room: number
}

/** What Gmail does with the newsletter of `count` products, counted from its HTML. */
export function clipNewsletter(parts: NewsletterParts, products: readonly Product[], count: number): Clip {
  const size = (n: number) => bytes(newsletterHtml(parts, products, n))
  const total = size(count)
  const isCut = total > GMAIL_LIMIT
  // The cut falls into the HTML from its start: the foot is not before it.
  const beforeCut = (n: number) => size(n) - bytes(parts.foot) <= GMAIL_LIMIT
  let shown = count
  if (isCut) while (shown > 0 && !beforeCut(shown)) shown--
  let room = 0
  if (!isCut) while (size(count + room + 1) <= GMAIL_LIMIT) room++
  return { kb: total / 1024, isCut, shown, room }
}

export type HtmlPiece = { text: string, kind?: 'tag' | 'attribute' | 'value' }

/** HTML source in pieces for highlighting; joined they are the source itself. */
export function htmlPieces(html: string): HtmlPiece[] {
  const pieces: HtmlPiece[] = []
  let at = 0
  for (const match of html.matchAll(/(<\/?)([\w!-]+)|([\w-]+)=("[^"]*")/g)) {
    const [whole, open, tag, attribute, value] = match
    if (match.index > at) pieces.push({ text: html.slice(at, match.index) })
    if (tag) pieces.push({ text: open! }, { text: tag, kind: 'tag' })
    else pieces.push({ text: attribute!, kind: 'attribute' }, { text: '=' }, { text: value!, kind: 'value' })
    at = match.index + whole.length
  }
  if (at < html.length) pieces.push({ text: html.slice(at) })
  return pieces
}
