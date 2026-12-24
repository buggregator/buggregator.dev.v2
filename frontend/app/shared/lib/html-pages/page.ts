// What Buggregator does with a page sent as HTML (modules/html of the server,
// 2.23.0): the answer, the title, the text of the feed card, and the frame.

/** One page, at most; more is refused. */
const PAGE_LIMIT = 1024 * 1024
/** Up to here the feed draws the page, above it shows its text. */
const PICTURE_LIMIT = 32 * 1024
const TITLE_LENGTH = 300
const CARD_TEXT_LENGTH = 300

const POPUPS = 'allow-popups allow-popups-to-escape-sandbox'

/**
 * The frame of the app. Never `allow-same-origin`: the visitor writes the page,
 * and with it their script would read this site.
 */
export const FRAME_SANDBOX = {
  open: `allow-scripts ${POPUPS}`,
  feed: POPUPS,
} as const

export const pageSize = (html: string) => new TextEncoder().encode(html).length

export const pageSizeText = (bytes: number) => bytes < 1000 ? `${bytes} bytes` : `${(bytes / 1024).toFixed(1)} KB`

export type PageAnswer = { status: 200 | 400, text: string }

export function answerPage(html: string): PageAnswer {
  if (pageSize(html) > PAGE_LIMIT) return { status: 400, text: 'html: body over 1 MB' }
  if (!html.trim()) return { status: 400, text: 'html: empty markup' }
  return { status: 200, text: '{"status":true}' }
}

export const hasPicture = (html: string) => pageSize(html) <= PICTURE_LIMIT

const oneLine = (text: string) => text.split(/\s+/).filter(Boolean).join(' ')
const cut = (text: string, length: number) => Array.from(text).slice(0, length).join('')

/** `&amp;` and the like as characters. Browser only; text without `&` needs no browser. */
function unescapeHtml(text: string) {
  if (!text.includes('&')) return text
  const field = document.createElement('textarea')
  field.innerHTML = text.replace(/</g, '&lt;')
  return field.value
}

export function pageTitle(html: string) {
  const title = /<title[^>]*>(.*?)<\/title>/is.exec(html)?.[1] ?? ''
  return cut(oneLine(unescapeHtml(title)), TITLE_LENGTH) || 'HTML page'
}

/** The visible text of the page, as the feed card shows it instead of a picture. */
export function pageText(html: string) {
  const text = html
    .replace(/<(script|style|head|template)\b.*?<\/(script|style|head|template)\s*>/gis, ' ')
    .replace(/<[^>]*>/g, ' ')
  return cut(oneLine(unescapeHtml(text)), CARD_TEXT_LENGTH)
}

/**
 * The page without its scripts, for the feed view. The frame there runs none
 * anyway; taking them out keeps the browser from writing about each in the
 * console. Browser only, and it stands alone: the test runs it in a browser.
 */
export function withoutScripts(html: string) {
  const page = new DOMParser().parseFromString(html, 'text/html')
  for (const script of page.querySelectorAll('script')) script.remove()
  for (const element of page.querySelectorAll('*')) {
    for (const { name } of [...element.attributes]) {
      if (/^on/i.test(name)) element.removeAttribute(name)
    }
  }
  return `<!doctype html>${page.documentElement.outerHTML}`
}

/** Links open in a new tab, not in the frame. After the doctype, or the page falls into quirks mode. */
export function frameDocument(html: string) {
  const doctype = /^\s*<!doctype[^>]*>/i.exec(html)?.[0] ?? ''
  return `${doctype}<base target="_blank">${html.slice(doctype.length)}`
}
