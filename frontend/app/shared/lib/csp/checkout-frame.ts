import { CART_SCRIPT, CHECKOUT, SHOP_ORIGIN } from '../../../data/csp-demo.ts'
import { escapeAttribute, policyForFrame } from './policy.ts'

/** What the frame posts: one message per violation, then `end`. */
export type FrameMessage = { directive: string, blocked: string } | { end: true }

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
addEventListener('DOMContentLoaded', () => {
  fetch('${api.url}').catch(() => {})
  setTimeout(() => parent.postMessage({ end: true }, '*'), 120)
})
</script><meta http-equiv="Content-Security-Policy" content="${escapeAttribute(policyForFrame(policy, SHOP_ORIGIN))}">`
    + `<link rel="stylesheet" media="x" href="${own.url}"><link rel="stylesheet" media="x" href="${css.url}">`
    + `<script async src="${ownjs.url}"></script><img src="${img.url}" alt="">`
    + `<script async src="${pay.url}"></script><iframe src="${frame.url}"></iframe>`
    + `<script>${CART_SCRIPT}</script><script async src="${spy.url}"></script>`
}
