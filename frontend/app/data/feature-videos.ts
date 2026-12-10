// Video guides in the hero of feature pages (#9501). One line per video:
// the page's path → the video's file name in frontend/videos/ (served at
// /videos/ by server/middleware/videos.ts). The files there
// are <name>.webm, <name>.mp4, <name>-poster.jpg, <name>.en.vtt (captions)
// and <name>.chapters.vtt. Only videos the owner accepted go here.
export type FeatureVideo = {
  /** File name in frontend/videos/, without the extension. */
  name: string
  /** What the video shows, for the play button and search engines. */
  title: string
  description: string
  /** Length in seconds. */
  seconds: number
  /** When the video went on the site, YYYY-MM-DD. */
  published: string
}

export const FEATURE_VIDEOS: Record<string, FeatureVideo> = {
  '/features/sentry': {
    name: 'errors',
    title: 'Errors in Buggregator',
    description: 'A short guide to the Errors page: the timeline, grouped view, stack trace, breadcrumbs, request context and the full trace.',
    seconds: 84,
    published: '2026-12-11',
  },
  '/features/email-testing': {
    name: 'mail',
    title: 'Mail in Buggregator',
    description: 'A short guide to catching email locally: one inbox, HTML preview, text and source, insights, attachments, mail rules and SMTP stages.',
    seconds: 109,
    published: '2026-12-11',
  },
  '/features/dumps': {
    name: 'var-dumps',
    title: 'Dumps in Buggregator',
    description: 'A short guide to dump() in Buggregator: dumps in one place, the value tree, the file and line, dumps from a request and from a command, and clean output.',
    seconds: 56,
    published: '2026-12-11',
  },
  '/features/logs': {
    name: 'logs',
    title: 'Logs in Buggregator',
    description: 'A short guide to the Logs page: one list for Monolog, Sentry and OpenTelemetry logs, source tabs, levels, search, context and all lines of one request.',
    seconds: 74,
    published: '2026-12-11',
  },
  '/features/mock-server': {
    name: 'mock-server',
    title: 'Mock server in Buggregator',
    description: 'A short guide to the mock server: rules, matching a request, the response to send, every call it got, requests with no match and importing an OpenAPI spec.',
    seconds: 95,
    published: '2026-12-11',
  },
}

const LOCALE_PREFIX = /^\/(ru|es)(?=\/|$)/

// The video for a page, by its path; a locale prefix or a trailing slash
// does not matter.
export function featureVideoFor(path: string): FeatureVideo | undefined {
  const clean = path.split(/[?#]/)[0].replace(LOCALE_PREFIX, '').replace(/\/+$/, '') || '/'
  return FEATURE_VIDEOS[clean]
}

// 84 → «1:24».
export function videoLength(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// The files of a video, as served at /videos/.
export function videoFiles(name: string) {
  const base = `/videos/${name}`
  return {
    webm: `${base}.webm`,
    mp4: `${base}.mp4`,
    poster: `${base}-poster.jpg`,
    captions: `${base}.en.vtt`,
    chapters: `${base}.chapters.vtt`,
  }
}

// schema.org VideoObject for the page, so search engines list the video.
export function videoSchema(video: FeatureVideo, origin: string) {
  const files = videoFiles(video.name)
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: `${origin}${files.poster}`,
    contentUrl: `${origin}${files.mp4}`,
    uploadDate: video.published,
    duration: `PT${Math.floor(video.seconds / 60)}M${video.seconds % 60}S`,
  }
}
