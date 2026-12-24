// The webhook receiver of /features/http-dumps: the check of the signature and
// the rules of a handler that ran against server 2.23.0 (#12111). Everything
// is counted in the browser, nothing is sent.

const toHex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('')

/** The signature header of a webhook: HMAC-SHA-256 over the bytes of the body. */
export async function signBody(body: string, secret: string, subtle: SubtleCrypto): Promise<string> {
  const encoder = new TextEncoder()
  const key = await subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return `sha256=${toHex(await subtle.sign('HMAC', key, encoder.encode(body)))}`
}

export type SignedWebhook = { body: string, signature: string, secret: string }

/**
 * Does the signature of the captured webhook fit this body? Browsers have
 * `crypto.subtle` on https and localhost only; without it the bodies are
 * compared, which gives the same answer: another body has another signature.
 */
export async function signatureFits(
  body: string,
  webhook: SignedWebhook,
  subtle: SubtleCrypto | undefined = globalThis.crypto?.subtle,
): Promise<boolean> {
  if (!subtle) return body === webhook.body
  return await signBody(body, webhook.secret, subtle) === webhook.signature
}

export type ReplayKind = 'same' | 'amount' | 'space' | 'nosig' | 'own'
export type Replay = { kind: ReplayKind, hasSignature: boolean, fits: boolean }
export type Handler = { isFixed: boolean, hasHandled: boolean, isFirstSend: boolean }
export type Answer = { status: number, body: string, comment: string }

const ANOTHER_BODY: Partial<Record<ReplayKind, string>> = {
  space: 'One space more. The JSON means the same, but a signature is about bytes.',
  amount: 'The signature covers the body. Somebody changed the amount, and your handler noticed.',
}

function crash({ kind }: Replay, { isFirstSend }: Handler): Answer {
  const comment = isFirstSend
    ? 'The webhook came once, and the handler crashed. Its copy crashes too, so you can look for the bug in peace. Then switch to the fixed handler and send it again.'
    : kind === 'same'
      ? 'It crashes on every copy: same bytes, same bug. Switch to the fixed handler and send it again.'
      : 'It crashes on this one too, before it looks at the signature. Switch to the fixed handler and send it again.'
  return { status: 500, body: `{"error":"Cannot read properties of undefined (reading 'id')"}`, comment }
}

/** What the handler answers to one replay. */
export function answerReplay(replay: Replay, handler: Handler): Answer {
  if (!handler.isFixed) return crash(replay, handler)
  if (!replay.hasSignature) {
    return { status: 401, body: '{"error":"no signature"}', comment: 'Anybody can post to a public address. Without a signature your handler has to say no, and it does.' }
  }
  if (!replay.fits) {
    return {
      status: 401,
      body: '{"error":"signature does not match"}',
      comment: ANOTHER_BODY[replay.kind] ?? 'You changed the body, so the signature no longer fits. It covers every single byte.',
    }
  }
  if (handler.hasHandled) {
    return { status: 200, body: '{"status":"already handled"}', comment: 'The same event came twice, and the order was not paid twice. Providers do send twice, so try it.' }
  }
  return { status: 200, body: '{"status":"order NW-20418 is paid"}', comment: 'The order is paid. The provider did not have to send anything, and nobody had to buy another lamp.' }
}
