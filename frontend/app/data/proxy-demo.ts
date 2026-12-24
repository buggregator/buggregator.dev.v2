import type { AppId, Outcome, PaymentRun, RuleId } from '../shared/lib/proxy/payment-run.ts'
import type { CodeLang } from '../shared/lib/code/code-pieces.ts'

// The words and the measured data of /features/http-proxy (design #12111).
// The ten payments are in mocks/http-proxy-runs.json: a PHP checkout
// (Guzzle 8.8.1) against Buggregator 2.23.0. The texts match those numbers.

/** The one order of all feature pages (northwind-story.md, #12088). */
export const ORDER = {
  number: 'NW-20418',
  cents: 8450,
  lines: [{ name: 'Mugs, lamp, candle', price: '€80.00' }, { name: 'Delivery', price: '€4.50' }],
  total: '€84.50',
}

export type RunSet = Record<RuleId, Record<AppId, Omit<PaymentRun, 'rule' | 'app'>>>
export const paymentRun = (runs: RunSet, rule: RuleId, app: AppId): PaymentRun => ({ rule, app, ...runs[rule][app] })

export const RULES: Array<{ id: RuleId, code: string, label: string, did: string }> = [
  { id: 'real', code: 'no rule', label: 'The real API answers', did: 'proxy' },
  { id: '429', code: '429', label: 'Too many requests', did: 'rule: answered' },
  { id: 'slow', code: '+3 s', label: 'A slow API', did: 'rule: passed on' },
  { id: 'drop', code: 'drop', label: 'Connection lost', did: 'rule: dropped' },
  { id: 'hang', code: 'no answer', label: 'It never answers', did: 'rule: no answer' },
]

export const APPS: Array<{ value: AppId, label: string, how: string }> = [
  { value: 'plain', label: 'Plain call', how: 'no timeout, no retry' },
  { value: 'careful', label: 'Timeout and retry', how: 'timeout 5 s, one retry, Idempotency-Key' },
]

export const OUTCOMES: Record<Outcome, { icon: 'check' | 'alert' | 'clock', text: string }> = {
  paid: { icon: 'check', text: 'Paid. Your receipt is on its way.' },
  fail: { icon: 'alert', text: 'Payment failed. Please try another card.' },
  saved: { icon: 'clock', text: 'Your order is saved. We will charge the card later.' },
}

export const STORY_WAITING = 'The app is waiting for the API…'
export const STORIES: Record<RuleId, Record<AppId, string>> = {
  real: {
    plain: 'No rule is on. The payment goes through, and Buggregator keeps the call with its whole answer.',
    careful: 'No rule is on. The payment goes through at the first try.',
  },
  429: {
    plain: 'The shop blames the card. The API was only busy, and it said when to come back: in 2 seconds.',
    careful: 'The shop waited the 2 seconds it was told and tried again. Still busy, so it kept the order and said so.',
  },
  slow: {
    plain: 'Paid, after three seconds of a silent button. Does your page show anything meanwhile?',
    careful: 'Three seconds is under the limit of five, so the payment goes through. A limit of two would have lost it.',
  },
  drop: {
    plain: 'No status, no answer. Was the customer charged? This app cannot know, and it blames the card.',
    careful: 'It tried again with the same Idempotency-Key, so the API can tell that it is one payment. Then it kept the order.',
  },
  hang: {
    plain: 'Nobody told this app to give up. The button turns until the proxy hangs up, after five minutes.',
    careful: 'It gave up twice, after five seconds each. The customer has an answer in 11 seconds, not in five minutes.',
  },
}

/** `seconds`: how long it waited; `gaveUp`: by itself, not because the proxy hung up after five minutes. */
export type HttpClient = {
  name: string
  limit: string
  seconds: number
  gaveUp: boolean
  // `code` in backticks.
  text: string
  code: string
  lang: CodeLang
  // The setting to look at in `code`.
  mark?: string
  error: string
}

export const PROXY_HOLDS_S = 300

export const HTTP_CLIENTS: HttpClient[] = [
  { name: 'Python httpx', limit: '5 s by default', seconds: 5, gaveUp: true, text: 'It gives up after 5 seconds by itself. Raise it only for calls you know are slow.', lang: 'python', code: 'httpx.post(url, json=order, timeout=10)', mark: 'timeout', error: 'ReadTimeout: The read operation timed out' },
  { name: 'Laravel Http', limit: '30 s by default', seconds: 30, gaveUp: true, text: '30 seconds is long for a page somebody looks at.', lang: 'php', code: 'Http::timeout(5)->post($url, $order);', mark: 'timeout', error: 'cURL error 28: Operation timed out after 30001 milliseconds with 0 bytes received' },
  { name: 'PHP file_get_contents', limit: '60 s from php.ini', seconds: 60, gaveUp: true, text: 'It takes `default_socket_timeout`, 60 seconds.', lang: 'php', code: 'stream_context_create([\'http\' => [\n    \'timeout\' => 5,\n]]);', error: 'HTTP request failed!' },
  { name: 'Symfony HttpClient', limit: '60 s from php.ini', seconds: 60, gaveUp: true, text: '`timeout` counts the silence, `max_duration` the whole call.', lang: 'php', code: 'HttpClient::create([\n    \'timeout\'      => 5,\n    \'max_duration\' => 10,\n]);', error: 'Idle timeout reached' },
  { name: 'PHP Guzzle', limit: 'no timeout set', seconds: 300, gaveUp: false, text: 'The default is 0: wait for ever.', lang: 'php', code: 'new Client([\'timeout\' => 5]);', error: 'cURL error 52: Empty reply from server' },
  { name: 'PHP curl', limit: 'no timeout set', seconds: 300, gaveUp: false, text: 'Only the connection has a limit, the answer has none.', lang: 'php', code: 'curl_setopt($ch, CURLOPT_TIMEOUT, 5);', mark: 'CURLOPT_TIMEOUT', error: 'Empty reply from server' },
  { name: 'Node.js axios', limit: 'no timeout set', seconds: 300, gaveUp: false, text: 'The default is 0: wait for ever.', lang: 'js', code: 'axios.post(url, order, { timeout: 5000 })', mark: 'timeout', error: 'ECONNRESET: socket hang up' },
  { name: 'Node.js fetch', limit: '300 s built in', seconds: 300, gaveUp: true, text: 'undici, the library under fetch, has a limit of 300 seconds. That is as long as the rule holds a call.', lang: 'js', code: 'fetch(url, {\n  signal: AbortSignal.timeout(5000),\n})', mark: 'signal', error: 'TypeError: fetch failed (other side closed)' },
  { name: 'Python requests', limit: 'no timeout set', seconds: 300, gaveUp: false, text: 'Without the argument it waits for ever.', lang: 'python', code: 'requests.post(url, json=order, timeout=5)', mark: 'timeout', error: 'ProxyError: Remote end closed connection' },
  { name: 'Go net/http', limit: 'no timeout set', seconds: 300, gaveUp: false, text: '`http.DefaultClient` has no timeout.', lang: 'go', code: 'client := &http.Client{\n    Timeout: 5 * time.Second,\n}', mark: 'Timeout', error: 'EOF' },
]

export const CLIENT_VERSIONS = 'Measured with Buggregator 2.23.0: httpx 0.29, requests 2.34, Laravel 13, Symfony 8.2, Guzzle 8.8, PHP 8.5, axios 1.23, undici 8.14, Go 1.27.'

/** `GET /api/proxy/ca.crt` after three starts: the first bytes of the SHA-256. */
export type CertStore = 'disk' | 'memory'
export const CERTIFICATES: Record<CertStore, string[]> = {
  disk: ['93:B0:8F:13:23:56:D4:33', '93:B0:8F:13:23:56:D4:33', '93:B0:8F:13:23:56:D4:33'],
  memory: ['31:4A:52:40:4F:A1:05:92', 'EB:6F:2B:F7:65:FE:C8:BC', '62:E5:35:8B:F7:8D:D2:3B'],
}

/** A draw close to the odds at every position of the slider: 20 % gives 20, 4 and 1 lost. */
export const ODDS_SEED = 23294
