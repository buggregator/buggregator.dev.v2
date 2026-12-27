import { llmsText } from '../lib/llms'

export default defineEventHandler(async (event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const [tips, cases] = await Promise.all([loadTips(), loadCases()])
  return llmsText({ site: useRuntimeConfig().public.siteUrl, tipCount: tips.length, cases })
})
