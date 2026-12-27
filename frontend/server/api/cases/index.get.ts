import { toCaseSummary } from '../../lib/cases'

// GET /api/cases → every case's summary, newest first.
export default defineEventHandler(async () => (await loadCases()).map(toCaseSummary))
