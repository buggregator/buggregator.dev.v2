import { toSummary } from '../../lib/tips'

// GET /api/cases/<slug> → the case with its related tips' summaries.
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const found = (await loadCases()).find(c => c.slug === slug)
  if (!found) throw createError({ statusCode: 404, statusMessage: 'Case not found' })
  const tips = await loadTips()
  const related = found.related
    .map(r => tips.find(t => t.slug === r))
    .filter(t => t !== undefined)
    .map(toSummary)
  return { ...found, related }
})
