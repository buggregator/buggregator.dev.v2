import { isGitHubAnswer } from '../../../lib/github-answers'

// GET /api/public/github/{repos,contributors,stats} → the backend's answer,
// kept by this server (server/utils/github.ts).
export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name') ?? ''
  if (!isGitHubAnswer(name)) throw createError({ statusCode: 404 })
  try {
    const answer = await loadGitHubAnswer(name)
    // The same headers as the backend sends.
    setResponseHeaders(event, { 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' })
    return answer
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'GitHub numbers are not available' })
  }
})
