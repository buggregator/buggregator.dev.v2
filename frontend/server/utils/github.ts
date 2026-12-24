import { GITHUB_ANSWERS, type GitHubAnswer } from '../lib/github-answers'
import { lastGood } from '../lib/last-good'

// All renders reach the backend from one address, and it allows a burst of 5
// (src/_http.yaml): the server asks once in a few minutes for all of them.
const FRESH_MS = 5 * 60_000
const RETRY_MS = 15_000
const TIMEOUT_MS = 5_000

const keep = (name: GitHubAnswer) => lastGood(
  () => $fetch<Record<string, unknown>>(`/api/public/github/${name}`, {
    baseURL: useRuntimeConfig().apiBaseUrl,
    timeout: TIMEOUT_MS,
    retry: 0,
  }),
  { freshMs: FRESH_MS, retryMs: RETRY_MS, isGood: GITHUB_ANSWERS[name] },
)

const answers: Record<GitHubAnswer, ReturnType<typeof keep>> = {
  repos: keep('repos'),
  contributors: keep('contributors'),
  stats: keep('stats'),
}

export const loadGitHubAnswer = (name: GitHubAnswer) => answers[name]()
