// Canonical addresses only, no trailing slash. Feature pages are English
// only, so they have no /ru or /es entries. Add a page here when one is added.
// No lastmod: a build date would change on every deploy and mean nothing.
export const SITEMAP_PAGES = [
  '/',
  '/features/sentry',
  '/features/opentelemetry',
  '/features/traces',
  '/features/email-testing',
  '/features/profiler',
  '/features/inspector',
  '/features/metrics',
  '/features/http-proxy',
  '/features/sms',
  '/features/mock-server',
  '/features/xdebug',
  '/features/dumps',
  '/features/logs',
  '/features/http-dumps',
  '/features/llm-calls',
  '/features/mcp-api',
  '/features/testing-api',
  '/features/broadcast-events',
  '/features/cron-monitoring',
  '/features/request-timeline',
  '/features/queue-jobs',
  '/features/feed-filters',
  '/features/teams',
  '/features/webhooks',
  '/features/html-pages',
  '/features/csp-reports',
  '/features/jetbrains-plugin',
  '/tips',
  '/cases',
  '/sponsors',
  '/ru',
  '/ru/sponsors',
  '/es',
  '/es/sponsors',
]

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig().public.siteUrl
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  // Every tip page (/tips/<slug>) comes from its content file.
  const tipPages = (await loadTips()).map(t => `/tips/${t.slug}`)
  const casePages = (await loadCases()).map(c => `/cases/${c.slug}`)
  const urls = [...SITEMAP_PAGES, ...tipPages, ...casePages].map(p => `<url><loc>${base}${p}</loc></url>`).join('')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
})
