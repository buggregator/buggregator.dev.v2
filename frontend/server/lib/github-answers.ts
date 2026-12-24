// The GitHub numbers of the backend (src/github) that the site's server keeps
// for every render and visitor: which ones, and when an answer has data.
type Answer = { repos?: unknown, contributors?: unknown, downloads?: unknown }

const hasItems = (list: unknown) => Array.isArray(list) && list.length > 0

export const GITHUB_ANSWERS = {
  repos: (a: Answer) => hasItems(a?.repos),
  contributors: (a: Answer) => hasItems(a?.contributors),
  stats: (a: Answer) => !!a?.downloads,
} as const

export type GitHubAnswer = keyof typeof GITHUB_ANSWERS

export const isGitHubAnswer = (name: string): name is GitHubAnswer => Object.hasOwn(GITHUB_ANSWERS, name)

const BASE = '/api/public/github/'

// Only reading these is ours: the webhook on the same path goes to the backend.
export const isKeptByTheSite = (method: string, path: string) =>
  method === 'GET' && path.startsWith(BASE) && isGitHubAnswer(path.slice(BASE.length))
