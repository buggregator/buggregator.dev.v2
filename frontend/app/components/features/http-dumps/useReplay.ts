import { REPLAY_CHOICES, REPLAY_NAMES, WEBHOOK, type ReplayChoice } from '~/data/http-dumps-demo'
import { answerReplay, signatureFits, type Answer, type ReplayKind } from '~/shared/lib/http-dumps/webhook'

const LOG_LENGTH = 4

export type SentReplay = { id: number, name: string, status: number }

/**
 * The replay of the hero. Owns the changed request (body, signature), the
 * handler (with the bug or fixed, has it paid the order) and what was sent.
 * Nothing leaves the page. The first answer is part of the server HTML.
 */
export function useReplay() {
  const body = ref(WEBHOOK.body)
  const kind = ref<ReplayKind>('same')
  const hasSignature = ref(true)
  const fits = ref(true)
  const isFixed = ref(false)
  const answer = ref<Answer>(answerReplay({ kind: 'same', hasSignature: true, fits: true }, { isFixed: false, hasHandled: false, isFirstSend: true }))
  const log = ref<SentReplay[]>([{ id: 0, name: REPLAY_NAMES.same, status: answer.value.status }])
  let hasHandled = false
  let sentCount = 1

  // The signature is counted again on every change; only the last count is shown.
  async function check() {
    const checked = body.value
    const isFit = await signatureFits(checked, WEBHOOK)
    if (checked === body.value) fits.value = isFit
    return isFit
  }

  async function send() {
    const sent = { kind: kind.value, hasSignature: hasSignature.value }
    const isFit = await check()
    const reply = answerReplay({ ...sent, fits: isFit }, { isFixed: isFixed.value, hasHandled, isFirstSend: false })
    if (reply.status === 200) hasHandled = true
    answer.value = reply
    log.value = [{ id: sentCount++, name: REPLAY_NAMES[sent.kind], status: reply.status }, ...log.value].slice(0, LOG_LENGTH)
  }

  /** An example sends at once. */
  function choose(choice: ReplayChoice) {
    kind.value = choice.kind
    hasSignature.value = choice.kind !== 'nosig'
    body.value = choice.body
    return send()
  }

  /** Typing only counts. The text of an example, typed by hand, is that example. */
  function edit(text: string) {
    body.value = text
    kind.value = REPLAY_CHOICES.find(c => c.body === text && (c.kind !== 'nosig') === hasSignature.value)?.kind ?? 'own'
    return check()
  }

  /** Another handler starts anew: it has paid nothing yet. */
  function setHandler(isNowFixed: boolean) {
    isFixed.value = isNowFixed
    hasHandled = false
    return send()
  }

  return { body, kind, hasSignature, fits, isFixed, answer, log, choose, edit, send, setHandler }
}
