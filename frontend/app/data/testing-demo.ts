// The story of /features/testing-api: one test of the Northwind shop, run
// against server 2.23.0 (#12110). The page says «Thank you» each time.
export type ScenarioId = 'job' | 'ok' | 'noSms'

// Times in ms from the cursor, measured in real Playwright runs.
export type TestRun = {
  // When each step of the test was over; a step the test never got to has none.
  steps: number[]
  sms?: number
  webhook?: number
  mail?: number
  error?: number
}

export const RUNS: Record<ScenarioId, TestRun> = {
  job: { steps: [0, 271, 603, 868, 1107, 1611], sms: 586, webhook: 1084, error: 1284 },
  ok: { steps: [0, 177, 529, 824, 997, 1508], sms: 511, webhook: 978, mail: 1168 },
  noSms: { steps: [0, 200, 15210] },
}

export const SCENARIOS: Array<{ id: ScenarioId, label: string }> = [
  { id: 'job', label: 'A job fails' },
  { id: 'ok', label: 'All good' },
  { id: 'noSms', label: 'No SMS' },
]

export const STEPS = [
  'since = bg.cursor()',
  'page: open the checkout, click “Pay”',
  'bg.waitForSms({ to, since })',
  'page: type the code, see “Thank you”',
  'bg.waitForEvent({ q: \'order.paid\', since })',
  // The job fails after the webhook: without `settle` this check would miss it.
  'bg.expectNoErrors({ since, settle: 500 })',
]

// Not NW-20418: that order fails on the other pages, this one is paid.
export const SHOP = {
  order: 'NW-20431',
  total: '84.50 EUR',
  mail: 'anna@example.com',
  phone: '+1 555 000 2222',
  code: '482913',
  oldCode: '118204',
  error: 'No tax rate for country “NO”',
}

export type ErrorSource = 'sentry' | 'monolog_error' | 'proxy_5xx'
export const ERROR_SOURCES: ErrorSource[] = ['sentry', 'monolog_error', 'proxy_5xx']

export type ErrorCase = {
  icon: 'sentry' | 'logs' | 'proxy' | 'mock-server'
  text: string
  source: ErrorSource
  // Never an error, and why.
  never?: string
}

// From the docs of 2.23.0, guides/testing «Check that there were no errors».
export const ERROR_CASES: ErrorCase[] = [
  { icon: 'sentry', text: 'An exception in a job, sent by the Sentry SDK', source: 'sentry' },
  { icon: 'sentry', text: 'A Sentry message of level warning', source: 'sentry', never: 'only a warning' },
  { icon: 'logs', text: 'Monolog, level ERROR: “Stock is out of sync”', source: 'monolog_error' },
  { icon: 'proxy', text: 'Your app calls the payment API through the proxy, and it answers 503', source: 'proxy_5xx' },
  { icon: 'proxy', text: 'The same call, and it answers 429', source: 'proxy_5xx', never: 'not a 5xx' },
  { icon: 'mock-server', text: 'A 500 that your own mock rule answers', source: 'proxy_5xx', never: 'you asked for it' },
]
