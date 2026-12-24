import { CART_HASH, CHECKOUT, CSP_STEPS, FIRST_VERDICT, type CheckoutPart, type CspStepId, type CspVerdict } from '~/data/csp-demo'
import { checkoutFrame, type FrameMessage } from '~/shared/lib/csp/checkout-frame'
import { allowSource, resourceOf, sourceOf, type CspMode } from '~/shared/lib/csp/policy'

const TYPING_PAUSE = 350

/**
 * The policy the visitor writes and what their own browser says about it.
 *
 * Owns: the text (`policy`) and the last verdict (`verdict`), which changes
 * only when a hidden sandboxed frame has loaded the checkout under the new
 * policy. The first verdict comes with the page: no frame runs until the
 * visitor changes something, and never on the server.
 */
export function useCspCheckout() {
  const policy = ref(FIRST_VERDICT.policy)
  const verdict = shallowRef<CspVerdict>(FIRST_VERDICT)
  let stopFrame = () => {}
  let typing: ReturnType<typeof setTimeout> | undefined

  function judge(mode: CspMode) {
    clearTimeout(typing)
    stopFrame()
    const asked = policy.value
    const blocked = new Set<CheckoutPart>()
    const frame = document.createElement('iframe')
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.setAttribute('aria-hidden', 'true')
    frame.hidden = true

    function onMessage({ source, data }: MessageEvent<FrameMessage>) {
      if (!frame.contentWindow || source !== frame.contentWindow) return
      if ('end' in data) {
        stopFrame()
        verdict.value = { policy: asked, mode, blocked: (Object.keys(CHECKOUT) as CheckoutPart[]).filter(id => blocked.has(id)) }
        return
      }
      const part = resourceOf(CHECKOUT, data.directive, data.blocked)
      if (part) blocked.add(part)
    }

    stopFrame = () => {
      window.removeEventListener('message', onMessage)
      frame.remove()
      stopFrame = () => {}
    }
    window.addEventListener('message', onMessage)
    frame.srcdoc = checkoutFrame(asked)
    document.body.append(frame)
  }

  // A mode chosen while a frame runs must not be lost with it.
  let wantedMode: CspMode = FIRST_VERDICT.mode

  function setMode(mode: CspMode) {
    wantedMode = mode
    // The mode changes nothing about what the policy matches.
    if (verdict.value.policy === policy.value) verdict.value = { ...verdict.value, mode }
    judge(mode)
  }

  function type(text: string) {
    policy.value = text
    clearTimeout(typing)
    typing = setTimeout(() => judge(wantedMode), TYPING_PAUSE)
  }

  function goTo(id: CspStepId) {
    const step = CSP_STEPS.find(s => s.id === id)!
    policy.value = step.policy
    wantedMode = step.mode
    judge(step.mode)
  }

  function allow(part: CheckoutPart) {
    policy.value = allowSource(policy.value, CHECKOUT[part].directive, sourceOf(CHECKOUT[part], CART_HASH))
    judge(wantedMode)
  }

  onBeforeUnmount(() => {
    clearTimeout(typing)
    stopFrame()
  })

  return { policy, verdict, setMode, type, goTo, allow }
}
