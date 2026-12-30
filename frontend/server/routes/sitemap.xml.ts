import { VIDEOS } from '../../app/data/feature-videos.ts'
import { sitemapUrl, VIDEO_NAMESPACE } from '../lib/video-sitemap.ts'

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
  '/features/plugins',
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
  // Every tip page (/tips/<slug>) comes from its content file. Only a tip about
  // a video names it: on a feature page the video is beside the point.
  const tipUrls = (await loadTips()).map(({ slug, title, video }) =>
    sitemapUrl(base, `/tips/${slug}`, video ? { video: VIDEOS[video.name]!, title } : undefined))
  const caseUrls = (await loadCases()).map(c => sitemapUrl(base, `/cases/${c.slug}`))
  const urls = [...SITEMAP_PAGES.map(p => sitemapUrl(base, p)), ...tipUrls, ...caseUrls].join('')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="${VIDEO_NAMESPACE}">${urls}</urlset>`
})
