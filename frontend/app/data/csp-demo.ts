import { isEmptyPolicy, samePolicy, type CspMode, type CspResource } from '../shared/lib/csp/policy.ts'

// The checkout of the made-up shop «Northwind» on /features/csp-reports: what
// it loads, the policies of the story and what is said about each. Counts,
// lines and columns are those of server 2.23.0 with real Chromium (#12113).

export type CheckoutPart = 'pay' | 'frame' | 'css' | 'img' | 'inline' | 'api' | 'own' | 'ownjs' | 'spy'

export const SHOP_ORIGIN = 'https://shop.northwind.example'

/** The one inline script of the page and its hash: change both or none. */
export const CART_SCRIPT = 'window.cart = { items: 4, total: 84.50 }'
export const CART_HASH = '\'sha256-YC+8qd0fA8ED31x4MkDW+DDT3cAwQcDcgOutiXAOlTY=\''

/** In the order of the list; `at`: the file and line the report names. */
export const CHECKOUT: Record<CheckoutPart, CspResource & { at: string }> = {
  pay: { directive: 'script-src', url: 'https://js.payments.example/v3', at: 'checkout' },
  frame: { directive: 'frame-src', url: 'https://pay.payments.example/card', at: 'checkout:15' },
  css: { directive: 'style-src', url: 'https://fonts.example/fraunces.css', at: 'checkout:7' },
  img: { directive: 'img-src', url: 'https://img.northwind-cdn.example/mug.jpg', at: 'checkout:14' },
  inline: { directive: 'script-src', url: 'inline', at: 'checkout:16' },
  api: { directive: 'connect-src', url: 'https://api.northwind-shop.example/cart', at: 'app.js:1:29' },
  own: { directive: 'style-src', url: `${SHOP_ORIGIN}/app.css`, at: 'checkout:6' },
  ownjs: { directive: 'script-src', url: `${SHOP_ORIGIN}/app.js`, at: 'checkout:8' },
  // A script nobody of the team added.
  spy: { directive: 'script-src', url: 'https://stat-cnt.example/t.js', at: 'checkout' },
}

export const CHECKOUT_PARTS = Object.keys(CHECKOUT) as CheckoutPart[]

const STRICT = 'default-src \'self\';'
const OWN = `default-src 'self';
script-src 'self' https://js.payments.example ${CART_HASH};
frame-src https://pay.payments.example;
style-src 'self' https://fonts.example;
img-src 'self' https://img.northwind-cdn.example;
connect-src 'self' https://api.northwind-shop.example;`

export type CspStepId = 'strict' | 'report' | 'own' | 'enforce'
export type CspStep = { id: CspStepId, label: string, policy: string, mode: CspMode }

export const CSP_STEPS: CspStep[] = [
  { id: 'strict', label: '1. Strict at once', policy: STRICT, mode: 'enforce' },
  { id: 'report', label: '2. Report only', policy: STRICT, mode: 'report' },
  { id: 'own', label: '3. Allow what is yours', policy: OWN, mode: 'report' },
  { id: 'enforce', label: '4. Enforce', policy: OWN, mode: 'enforce' },
]

/** A policy, its mode and what the browser said it blocks. */
export type CspVerdict = { policy: string, mode: CspMode, blocked: CheckoutPart[] }

/** The first screen, in the server's HTML: no frame runs for it. */
export const FIRST_VERDICT: CspVerdict = {
  policy: STRICT,
  mode: 'enforce',
  blocked: ['pay', 'frame', 'css', 'img', 'inline', 'api', 'spy'],
}

/** The step of the story the visitor is on; none with a policy of their own. */
export const stepOf = ({ policy, mode }: CspVerdict) =>
  CSP_STEPS.find(s => s.mode === mode && samePolicy(s.policy, policy))?.id ?? null

export const onlyStrangerLeft = ({ blocked }: CspVerdict) => blocked.length === 1 && blocked[0] === 'spy'

export const paymentGone = ({ mode, blocked }: CspVerdict) =>
  mode === 'enforce' && (blocked.includes('pay') || blocked.includes('frame'))

const things = (n: number) => `${n} ${n === 1 ? 'thing' : 'things'}`

/** The sentence next to the steps. */
export function storyOf(verdict: CspVerdict): string {
  const { policy, mode, blocked } = verdict
  if (isEmptyPolicy(policy)) return 'There is no policy, so the page may load anything. Also the script nobody knows.'
  if (!blocked.includes('spy')) {
    return `You allowed a script nobody knows. ${paymentGone(verdict) ? 'And the payment form is still gone.' : 'It can read the card number.'}`
  }
  if (onlyStrangerLeft(verdict)) {
    return mode === 'enforce'
      ? 'The shop works, and the one script nobody added is out. If it comes back, you get a report.'
      : 'One report is left. Nobody on the team knows stat-cnt.example, so do not allow it. Enforce the policy instead.'
  }
  if (mode === 'report') return `The page works as before, and you already know the ${blocked.length} things the policy would block.`
  if (paymentGone(verdict)) return 'The payment form is gone. The customer cannot pay, and your server logs show nothing.'
  const others = blocked.length - 1
  return `The customer can pay again. ${others} more ${others === 1 ? 'thing is' : 'things are'} missing on the page.`
}

export const blockedNote = ({ mode, blocked }: CspVerdict) =>
  mode === 'enforce' && blocked.length ? `${things(blocked.length)} blocked` : 'Nothing is blocked'

export const checkoutLabel = (verdict: CspVerdict) => [
  'The checkout page.',
  paymentGone(verdict) ? 'The payment form is missing.' : 'The payment form works.',
  !paymentGone(verdict) && (verdict.mode === 'report' || !verdict.blocked.includes('spy')) && 'A foreign script copies the card number.',
].filter(Boolean).join(' ')

/** What a report says was blocked, as the app prints it. */
export function reportLine(part: CheckoutPart) {
  const { directive, url, at } = CHECKOUT[part]
  // Chromium names the exact directive for files of scripts and styles.
  const effective = /^(?:script|style)-src$/.test(directive) ? `${directive}-elem` : directive
  return { directive: effective, blocked: url.replace('https://', ''), at }
}

/** Five versions of the policy; `left`: the reports each one still brings. */
export type StairStep = { title: string, add: string, text?: string, left: CheckoutPart[] }

export const CSP_STAIR: StairStep[] = [
  { title: '1. Only your own files', add: '+ default-src \'self\'', text: 'Report only. Nothing breaks, the list is complete.', left: ['css', 'img', 'inline', 'api', 'pay', 'frame', 'spy'] },
  { title: '2. The payment form', add: '+ script-src \'self\' https://js.payments.example; frame-src https://pay.payments.example', left: ['css', 'img', 'inline', 'api', 'spy'] },
  { title: '3. Fonts and pictures', add: '+ style-src \'self\' https://fonts.example; img-src \'self\' https://img.northwind-cdn.example', left: ['inline', 'api', 'spy'] },
  { title: '4. The cart', add: '+ connect-src \'self\' https://api.northwind-shop.example; script-src … \'sha256-YC+8qd0f…\'', text: 'One inline script by its hash, not all of them.', left: ['spy'] },
  { title: '5. Enforce', add: 'Content-Security-Policy', text: 'Drop «-Report-Only». The page works, the stranger is out, and the reports keep coming.', left: ['spy'] },
]

/** Short names on the blocks of the stair. */
export const STAIR_LABELS: Record<CheckoutPart, string> = {
  pay: 'script-src payments',
  frame: 'frame-src payments',
  css: 'style-src fonts',
  img: 'img-src mug.jpg',
  inline: 'script-src inline',
  api: 'connect-src cart',
  own: 'style-src app.css',
  ownjs: 'script-src app.js',
  spy: 'script-src stat-cnt',
}
