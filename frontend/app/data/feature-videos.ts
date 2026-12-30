// Video guides in the hero of feature pages (#9501): VIDEOS describes each
// video, FEATURE_VIDEOS puts them on pages. The files are in frontend/videos/
// (served at /videos/ by server/middleware/videos.ts): <name>.webm,
// <name>.mp4, <name>-poster.jpg, <name>.en.vtt (captions) and
// <name>.chapters.vtt. Only videos the owner accepted go here.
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
  /** Id of the video on our YouTube channel: it plays there. None: our file plays. */
  youtube?: string
  /** Made on the shop Northwind and server 2.23.0; the home page shows these only. */
  isCurrent?: boolean
}

/** A chapter of a video, in whole seconds, with the words spoken in it. */
export type VideoChapter = { title: string, start: number, end: number, text: string }

/** The page whose main thing is one video: its tip. */
export type WatchPage = { title: string, path: string, chapters: VideoChapter[] }

// Our YouTube channel, for the footer and the links under a video. Empty: no links.
export const YOUTUBE_CHANNEL: string = 'https://www.youtube.com/@buggregator'

const PUBLISHED = '2026-12-11'

// Every video on the site, by file name.
export const VIDEOS: Record<string, FeatureVideo> = {
  'errors': {
    name: 'errors',
    title: 'Errors in Buggregator',
    description: 'A short guide to the Errors page: errors as they arrive, repeats in one group, what the customer wrote, the line that threw, the steps before it, tags, and the whole request across three services.',
    seconds: 65,
    published: '2026-12-24',
    youtube: 'OYSaKacbaCE',
    isCurrent: true,
  },
  'traces': {
    name: 'traces',
    title: 'Traces in Buggregator',
    description: 'A short guide to traces: every request of your services in one list, the slowest first, what it did by time, the waterfall, the flame graph and the calls in order, from OpenTelemetry and the Sentry SDK.',
    seconds: 74,
    published: '2026-12-24',
    youtube: 'qt_VHpyhnKI',
    isCurrent: true,
  },
  'llm-calls': {
    name: 'llm-calls',
    title: 'LLM calls in Buggregator',
    description: 'A short guide to LLM calls: the calls of one chat together, with tokens and an estimated cost, a tool call and its answer, a failed call and its retry, all that a call sent, and its trace.',
    seconds: 70,
    published: '2026-12-24',
    youtube: 'WCtxVA8oSOk',
    isCurrent: true,
  },
  'logs': {
    name: 'logs',
    title: 'Logs in Buggregator',
    description: 'A short guide to the Logs page: Monolog, Sentry and OpenTelemetry in one list, the errors per minute, search by an order number, all lines of one request, and the way to its trace.',
    seconds: 65,
    published: '2026-12-24',
    youtube: '_LoF204NMIE',
    isCurrent: true,
  },
  'mail': {
    name: 'mail',
    title: 'Mail in Buggregator',
    description: 'A short guide to catching email locally: every mail in one inbox, how it looks on a phone, a check of its links, the attached invoice, and a rule that makes the mail server refuse the next one.',
    seconds: 65,
    published: '2026-12-24',
    youtube: 'YxHPP7k6gno',
    isCurrent: true,
  },
  'http-dumps': {
    name: 'http-dumps',
    title: 'HTTP dumps in Buggregator',
    description: 'A short guide to HTTP dumps: a payment webhook as it arrives, its body and signature, sent again to your handler until it answers 200, with a changed amount it gets 401, and the export as cURL, .http and HAR.',
    seconds: 67,
    published: '2026-12-24',
    youtube: 'kiLLMHMC19M',
    isCurrent: true,
  },
  'mock-server': {
    name: 'mock-server',
    title: 'Mock server in Buggregator',
    description: 'A short guide to the mock server: rules, matching a request, the response to send, every call it got, requests with no match and importing an OpenAPI spec.',
    seconds: 95,
    published: PUBLISHED,
    youtube: 'RbcpdeIpli0',
  },
  'var-dumps': {
    name: 'var-dumps',
    title: 'Dumps in Buggregator',
    description: 'A short guide to dump() in Buggregator: an order as a tree with types and access signs, the file and line of the dump, the request it came from, and a dump from a queue worker with its command.',
    seconds: 62,
    published: '2026-12-27',
    youtube: 'jdv2blwzY8E',
    isCurrent: true,
  },
  'profiler': {
    name: 'profiler',
    title: 'Profiler in Buggregator',
    description: 'A short guide to the profiler: a slow report, who calls whom, the hottest path, the flame chart, the functions sorted by their own time, and both profiles compared after the fix.',
    seconds: 69,
    published: '2026-12-27',
    youtube: '6Y4nOmZ2FGU',
    isCurrent: true,
  },
  'inspector': {
    name: 'inspector',
    title: 'Inspector in Buggregator',
    description: 'A short guide to Inspector in Buggregator: an export that ran out of memory, the query that filled it, the same export in parts at 30 megabytes, and a gap in a web request that gets a name.',
    seconds: 65,
    published: '2026-12-27',
    youtube: 'Ra7YU7lGwQY',
    isCurrent: true,
  },
  'sms': {
    name: 'sms',
    title: 'SMS in Buggregator',
    description: 'A short guide to the SMS page: every text your app sends, shown as an iPhone or Android phone shows it, with its one-time code, link check, paid parts and missing fields. No real phone gets it.',
    seconds: 55,
    published: '2026-12-24',
    youtube: '9nZ4oyJPm9Y',
    isCurrent: true,
  },
  'metrics': {
    name: 'metrics',
    title: 'Metrics in Buggregator',
    description: 'A short guide to metric charts: the numbers your services send on one wall, a chart opened and split by route, the slow traces behind a spike, from Sentry SDKs and OpenTelemetry.',
    seconds: 64,
    published: '2026-12-24',
    youtube: 's_g3tlwjHnE',
    isCurrent: true,
  },
  'xdebug': {
    name: 'xdebug',
    title: 'Xdebug in Buggregator',
    description: 'A short guide to debugging PHP in the browser: a receipt with a wrong total, a breakpoint in the cart, the paused line, step over until a price changes by itself, and the right total after the fix.',
    seconds: 68,
    published: '2026-12-27',
    youtube: 'KSLtsI6Ns3I',
    isCurrent: true,
  },
  'ai-agents': {
    name: 'ai-agents',
    title: 'AI agents in Buggregator',
    description: 'A short guide to the built-in MCP server: a coding agent asked in plain words reads the last error through read-only tools, and its answer matches the same event, request and stack trace in the UI.',
    seconds: 77,
    published: '2026-12-11',
    youtube: 'pWsPaOo1mwg',
  },
  'overview': {
    name: 'overview',
    title: 'Buggregator overview',
    description: 'A short tour of Buggregator: one local server for errors, traces, logs, mail and dumps, sections with counts, full event detail, the trace waterfall, logs, caught mail and Ctrl+K to jump anywhere.',
    seconds: 82,
    published: '2026-12-11',
    youtube: 'qaEzpVCfe9w',
  },
  'ray': {
    name: 'ray',
    title: 'Ray in Buggregator',
    description: 'A short guide to ray() in Buggregator: an array and a table from a failed checkout, the payment call measured at five seconds, the exception, and a worker that waits for your click.',
    seconds: 64,
    published: '2026-12-27',
    youtube: 'qqhbZxIbz-k',
    isCurrent: true,
  },

  // Long videos, each on one problem with an example to run (examples repository).
  // Each lives in its tip (content/tips, `video:`), VIDEO_TIPS leads there.
  'claude-code-xdebug': {
    name: 'claude-code-xdebug',
    title: 'Claude Code and Xdebug',
    description: 'Claude Code finds a wrong cart total with a real PHP debugger over MCP: it sets a breakpoint, reads the stored value, fixes the code and sends the same request again.',
    seconds: 229,
    published: '2026-12-27',
    youtube: '-wvS0voh83Y',
  },
  'stripe-webhooks': {
    name: 'stripe-webhooks',
    title: 'Stripe webhooks on localhost',
    description: 'Catch a Stripe webhook once and send it to your local app again until the code is right: why the signature check fails when Express parses the body first, a repeated event, and a signature that is too old.',
    seconds: 237,
    published: '2026-12-27',
    youtube: 'E8IstIJPx6M',
  },
  'xdebug-docker': {
    name: 'xdebug-docker',
    title: 'Xdebug in Docker',
    description: 'Set up Xdebug in Docker Compose from zero, see why localhost:9003 is the wrong address, stop PHP on a line in the browser without an IDE, and find out why three nights are billed as two.',
    seconds: 318,
    published: '2026-12-27',
    youtube: 'vSh-XR1QliM',
  },
  'ai-agent-calls': {
    name: 'ai-agent-calls',
    title: 'What your AI agent really sends',
    description: 'Every call a support bot makes to the model: the prompt, the tools and their results, a 503 retried without a word, and the tokens. Then the same look at a real Claude Code session.',
    seconds: 311,
    published: '2026-12-27',
    youtube: 'MkOQo2XYVYg',
  },
  'opentelemetry-php-go': {
    name: 'opentelemetry-php-go',
    title: 'One trace across PHP and Go',
    description: 'The OpenTelemetry traces of a PHP shop and a Go service in one container: why one order shows up as two traces, how to read the waterfall and the flame graph, and the SQL query without an index.',
    seconds: 267,
    published: '2026-12-27',
    youtube: 'SGn-y8eAHBE',
  },
  'stripe-mock-claude-code': {
    name: 'stripe-mock-claude-code',
    title: 'Claude Code mocks Stripe',
    description: 'Claude Code mocks Stripe on localhost, pays three test orders and finds a double charge: a slow answer, a retry and a new idempotency key each time. It fixes the code and pays again.',
    seconds: 197,
    published: '2026-12-30',
    youtube: '_k0JMUA-taA',
  },
}

// Page path → its videos, the short guides. One line per page; a page without a line shows no video block.
// HTTP proxy has none: the `http-dumps` video says nothing of rules. Mock server:
// its video shows the old screen. Request timeline: `inspector` is not about it.
export const FEATURE_VIDEOS: Record<string, string[]> = {
  '/features/sms': ['sms'],
  '/features/metrics': ['metrics'],
  '/features/traces': ['traces'],
  '/features/llm-calls': ['llm-calls'],
  '/features/logs': ['logs'],
  '/features/sentry': ['errors'],
  '/features/email-testing': ['mail'],
  '/features/http-dumps': ['http-dumps'],
  '/features/xdebug': ['xdebug'],
  '/features/mcp-api': ['ai-agents'],
  '/features/dumps': ['var-dumps', 'ray'],
  '/features/inspector': ['inspector'],
  '/features/profiler': ['profiler'],
}

// Page path → the tips with a long video about it, linked under the guide.
type VideoTip = { tip: string, video: string, text: string }
const CLAUDE_CODE: VideoTip = { tip: 'claude-code-steps-through-php', video: 'claude-code-xdebug', text: 'Claude Code sets a breakpoint and steps through PHP' }
const PHP_AND_GO: VideoTip = { tip: 'one-opentelemetry-trace-php-go', video: 'opentelemetry-php-go', text: 'One OpenTelemetry trace across PHP and Go' }
const CLAUDE_STRIPE: VideoTip = { tip: 'stripe-idempotency-key-double-charge', video: 'stripe-mock-claude-code', text: 'Claude Code mocks Stripe and finds a double charge' }
export const VIDEO_TIPS: Record<string, VideoTip[]> = {
  '/features/mcp-api': [CLAUDE_CODE, CLAUDE_STRIPE],
  '/features/mock-server': [CLAUDE_STRIPE],
  '/features/xdebug': [{ tip: 'xdebug-could-not-connect-docker', video: 'xdebug-docker', text: 'Fix Xdebug "could not connect" in Docker without an IDE' }, CLAUDE_CODE],
  '/features/http-dumps': [{ tip: 'stripe-no-signatures-found-localhost', video: 'stripe-webhooks', text: 'Fix Stripe "no signatures found" and replay webhooks locally' }],
  '/features/llm-calls': [{ tip: 'what-your-ai-agent-sends', video: 'ai-agent-calls', text: 'What your AI agent really sends to the model' }],
  '/features/opentelemetry': [PHP_AND_GO],
  '/features/traces': [PHP_AND_GO],
}

export const videoTipsFor = (path: string) => (VIDEO_TIPS[path] ?? [])
  .map(({ tip, video, text }) => ({ to: `/tips/${tip}`, text: `Video, ${videoLength(VIDEOS[video]!.seconds)}: ${text}` }))

// The tour in the home page hero (HeroTourVideo), not on any feature page.
export const HOME_VIDEO = 'overview'

const LOCALE_PREFIX = /^\/(ru|es)(?=\/|$)/

// The videos of a page, by its path; a locale prefix or a trailing slash
// does not matter. None: an empty list.
export function featureVideosFor(path: string): FeatureVideo[] {
  const clean = path.split(/[?#]/)[0]!.replace(LOCALE_PREFIX, '').replace(/\/+$/, '') || '/'
  return (FEATURE_VIDEOS[clean] ?? []).map(name => VIDEOS[name]).filter((v): v is FeatureVideo => !!v)
}

// 84 → «1:24».
export function videoLength(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** `?t=25` of an address: a whole second of the video; anything else is its beginning. */
export function startSecond(t: unknown, length: number): number {
  const second = typeof t === 'string' && /^\d+$/.test(t) ? Number(t) : 0
  return second < length ? second : 0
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

// The video's own page on YouTube.
export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`

// schema.org VideoObject for the page, so search engines list the video. On its
// own page the video has the page's name, and each chapter an address.
export function videoSchema(video: FeatureVideo, origin: string, watch?: WatchPage) {
  const files = videoFiles(video.name)
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: watch?.title ?? video.title,
    description: video.description,
    thumbnailUrl: `${origin}${files.poster}`,
    contentUrl: `${origin}${files.mp4}`,
    ...(video.youtube && { embedUrl: `https://www.youtube.com/embed/${video.youtube}` }),
    uploadDate: `${video.published}T12:00:00+04:00`,
    duration: `PT${Math.floor(video.seconds / 60)}M${video.seconds % 60}S`,
    ...(watch && {
      hasPart: watch.chapters.map(({ title, start, end }) => ({
        '@type': 'Clip',
        name: title,
        startOffset: start,
        endOffset: end,
        url: `${origin}${watch.path}?t=${start}`,
      })),
    }),
  }
}
