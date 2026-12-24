// A Content Security Policy as text: what /features/csp-reports needs to
// compare it, add a source to it and give it to the browser.

export type CspMode = 'report' | 'enforce'

/** Something a page loads: the directive that decides about it and its address. */
export type CspResource = { directive: string, url: string }

const parts = (policy: string) => policy.split(';').map(p => p.replace(/\s+/g, ' ').trim()).filter(Boolean)
const nameOf = (part: string) => part.split(' ')[0]!.toLowerCase()

/** The policy in one form, whatever its line breaks and spaces. */
export const samePolicy = (a: string, b: string) => parts(a).join(';') === parts(b).join(';')

export const isEmptyPolicy = (policy: string) => parts(policy).length === 0

/** What the page itself needs to let through: `'sha256-…'` or an origin. */
export const sourceOf = (resource: CspResource, inlineHash: string) =>
  resource.url === 'inline' ? inlineHash : new URL(resource.url).origin

/**
 * The policy with one more source. A directive that is not there yet starts
 * with the sources of `default-src`, which it replaces: allowing one thing
 * must not block another.
 */
export function allowSource(policy: string, directive: string, source: string): string {
  const list = parts(policy)
  // `script-src-elem` wins over `script-src`, so the source has to go there.
  const at = [`${directive}-elem`, directive].map(name => list.findIndex(p => nameOf(p) === name)).find(i => i >= 0)
  // `'none'` means something only when it stands alone.
  const sources = (part = '') => part.split(' ').slice(1).filter(s => s.toLowerCase() !== '\'none\'')
  if (at !== undefined) {
    list[at] = [list[at]!.split(' ')[0], ...sources(list[at]), source].join(' ')
  }
  else {
    const inherited = sources(list.find(p => nameOf(p) === 'default-src'))
      .filter(s => !(directive === 'frame-src' && s.toLowerCase() === '\'self\''))
    list.push([directive, ...inherited, source].join(' '))
  }
  return `${list.join(';\n')};`
}

/**
 * The policy for a sandboxed frame. The frame has no origin of its own, so
 * `'self'` becomes the address of the page it stands for. Nothing may be sent,
 * so the reporting directives go; `frame-ancestors` and `sandbox` do not work
 * in a `<meta>`.
 */
export const policyForFrame = (policy: string, self: string) =>
  parts(policy)
    .filter(p => !['report-uri', 'report-to', 'frame-ancestors', 'sandbox'].includes(nameOf(p)))
    .join('; ')
    .replace(/'self'/gi, self)

/**
 * Which resource a `securitypolicyviolation` event is about. A browser may
 * give only the origin of a foreign address, or `script-src` for `script-src-elem`.
 */
export function resourceOf<T extends string>(resources: Record<T, CspResource>, directive: string, blocked: string): T | null {
  const ids = Object.keys(resources) as T[]
  const sameKind = (id: T) => directive.startsWith(resources[id].directive)
  return ids.find(id => sameKind(id) && resources[id].url === blocked)
    ?? ids.find(id => sameKind(id) && /^https?:\/\/[^/]+/.test(blocked) && resources[id].url.startsWith(blocked))
    ?? null
}

/** Text as the value of a double-quoted HTML attribute. */
export const escapeAttribute = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
