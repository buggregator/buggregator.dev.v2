// The project as a word in the address of each client.
export const MAX_KEY = 24

/** What a visitor typed, as a project key: a word of a-z, 0-9, _ and -. */
export const toProjectKey = (typed: string) => typed.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, MAX_KEY)

/** In a Sentry address a number is the SDK's own project id, not a project. */
export const isSentryNumber = (key: string) => /^\d+$/.test(key)

// Each address in two halves: the word goes between them.
export const ADDRESSES: { client: string, before: string, after: string }[] = [
  { client: 'Sentry', before: 'http://sentry@bugs:8000/', after: '' },
  { client: 'Mail, user name', before: 'smtp://', after: ':any@bugs:1025' },
  { client: 'Inspector', before: 'http://inspector:', after: '@bugs:8000' },
  { client: 'Profiler', before: 'http://profiler:', after: '@bugs:8000' },
  { client: 'Ray, host', before: 'ray:', after: '@bugs' },
  { client: 'Monolog, context', before: '$logger->error(\'Payment failed\', [\'project\' => \'', after: '\'])' },
]

export const EXAMPLE_KEYS = ['shop', 'payments', 'storefront', '1']

/** One sentence in three pieces: the middle one is the project. */
export function projectNote(key: string): { isWarning: boolean, before: string, project: string, after: string } {
  if (!key) return { isWarning: false, before: 'No key: everything lands in ', project: 'default', after: '.' }
  if (isSentryNumber(key)) {
    return { isWarning: true, before: 'In a Sentry address a number is the SDK’s own project id: these errors land in ', project: 'default', after: '. Use a word.' }
  }
  return { isWarning: false, before: 'A key nobody listed is fine: ', project: key, after: ' joins the project menu with its first event.' }
}
