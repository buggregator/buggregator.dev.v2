// INSPECTOR_URL with a project in it: http://inspector:<project>@host.
export const PROJECT_MAX_LENGTH = 24

/** What a visitor typed, as a name that needs no escaping in an address. */
export const projectKey = (typed: string) => typed.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, PROJECT_MAX_LENGTH)

export type UrlPart = { text: string, color?: string, meaning?: string }

export const urlParts = (project: string): UrlPart[] => [
  { text: 'http://' },
  { text: 'inspector', color: 'var(--link)', meaning: 'what it is' },
  ...(project ? [{ text: ':' }, { text: project, color: 'var(--accent)', meaning: 'the project' }] : []),
  { text: '@' },
  { text: '127.0.0.1:8000', color: 'var(--code-num)', meaning: 'where Buggregator runs' },
]

/** The projects after the first event; without a name it lands in `default`. */
export function projectsAfter(project: string): { key: string, note?: string, isTarget: boolean }[] {
  if (!project || project === 'default') return [{ key: 'default', note: '1 event', isTarget: true }]
  return [{ key: 'default', isTarget: false }, { key: project, note: '1 event, just added', isTarget: true }]
}
