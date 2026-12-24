import { CART_SCRIPT, CHECKOUT, SHOP_ORIGIN } from '../../../data/csp-demo.ts'
import { escapeAttribute, policyForFrame } from './policy.ts'

/** What the frame posts: one message per violation, then `end`. */
export type FrameMessage = { directive: string, blocked: string } | { end: true }

// Chromium judges the payment frame later than the rest, sometimes after the
// document is ready. Its answer is in when its report comes or its `load` fires
// (Chromium fires it for a blocked frame too). Firefox gives no `load` when the
// address does not answer, so the wait has a limit.
const FRAME_LIMIT = 1500

/**
 * The checkout as a document for a sandboxed frame: the browser itself judges
 * the policy. The listener stands before the `<meta>`, so no policy can stop
 * it. The typed text gets only into the `content` attribute, escaped; an
 * allowed address is a `.example` name, which never answers.
 */
export function checkoutFrame(policy: string): string {
  const { pay, frame, css, img, api, own, ownjs, spy } = CHECKOUT
  return `<!DOCTYPE html><script>
addEventListener('securitypolicyviolation', e => parent.postMessage({ directive: e.effectiveDirective, blocked: e.blockedURI }, '*'))
const isParsed = new Promise(done => addEventListener('DOMContentLoaded', done))
const isFrameDone = new Promise(done => {
  document.addEventListener('load', e => e.target.tagName === 'IFRAME' && done(), true)
  addEventListener('securitypolicyviolation', e => /^(frame|child)-src/.test(e.effectiveDirective) && done())
  setTimeout(done, ${FRAME_LIMIT})
})
isParsed.then(() => fetch('${api.url}')).catch(() => {})
Promise.all([isParsed, isFrameDone]).then(() => setTimeout(() => parent.postMessage({ end: true }, '*'), 120))
</script><meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policyForFrame(policy, SHOP_ORIGIN))}">`
    + `<link rel="stylesheet" media="x" href="${own.url}"><link rel="stylesheet" media="x" href="${css.url}">`
    + `<script async src="${ownjs.url}"></script><img src="${img.url}" alt="">`
    + `<script async src="${pay.url}"></script><iframe src="${frame.url}"></iframe>`
    + `<script>${CART_SCRIPT}</script><script async src="${spy.url}"></script>`
}
