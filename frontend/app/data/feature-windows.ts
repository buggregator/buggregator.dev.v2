import type { FeatureId } from './features.ts'
import { featureVideosFor, type FeatureVideo } from './feature-videos.ts'
import { FEATURE_PAGES } from './features.ts'
import { HOME_FEATURE_GROUPS } from './home-features.ts'

// The window a tool of «What do you need to find out?» opens on the home page:
// its documentation and a picture. Texts: home.features.about.<id>.
export type FeatureWindow = {
  // A page of docs.buggregator.dev, the same as on the feature page.
  docs: string
  // public/features/<shot>.webp, for a feature whose page has no video.
  shot?: string
}

export const FEATURE_WINDOWS: Record<FeatureId, FeatureWindow> = {
  sentry: { docs: 'config/sentry' },
  opentelemetry: { docs: 'config/opentelemetry', shot: 'opentelemetry-traces' },
  traces: { docs: 'config/traces' },
  requestTimeline: { docs: 'config/request-timeline', shot: 'request-timeline-payment' },
  csp: { docs: 'config/csp', shot: 'csp-list' },
  profiler: { docs: 'config/xhprof', shot: 'profiler-flame' },
  inspector: { docs: 'config/inspector', shot: 'inspector-request' },
  metrics: { docs: 'config/opentelemetry' },
  xdebug: { docs: 'config/xdebug' },
  httpDumps: { docs: 'config/http-dumps' },
  proxy: { docs: 'config/http-proxy', shot: 'http-proxy-rules' },
  mock: { docs: 'config/mock-server', shot: 'mock-server-page' },
  email: { docs: 'config/smtp' },
  sms: { docs: 'config/sms' },
  broadcast: { docs: 'config/broadcast', shot: 'broadcast-lost-value' },
  dumps: { docs: 'config/var-dumper', shot: 'dumps-feed' },
  htmlPages: { docs: 'config/html', shot: 'html-pages-open' },
  logs: { docs: 'config/logs' },
  queues: { docs: 'config/queues', shot: 'queue-list' },
  cron: { docs: 'config/crons', shot: 'cron-list' },
  llm: { docs: 'config/llm-inspector' },
  mcp: { docs: 'config/mcp' },
  testing: { docs: 'guides/testing', shot: 'testing-feed' },
  feedFilters: { docs: 'config/feed-filters', shot: 'feed-filters-list' },
  teams: { docs: 'config/sso', shot: 'teams-audit' },
  webhooks: { docs: 'config/webhooks', shot: 'webhooks-dump' },
  jetbrains: { docs: 'config/phpstorm-plugin', shot: 'jetbrains-dump' },
}

export const windowDocs = (id: FeatureId) => `https://docs.buggregator.dev/${FEATURE_WINDOWS[id].docs}.html`

/** The video of the feature's page, the first one. */
export const windowVideo = (id: FeatureId): FeatureVideo | undefined => featureVideosFor(FEATURE_PAGES[id].to)[0]

// The order of the block, group by group; after the last tool comes the first.
const ORDER = HOME_FEATURE_GROUPS.flatMap(g => g.features)
export const neighbour = (id: FeatureId, step: 1 | -1): FeatureId =>
  ORDER[(ORDER.indexOf(id) + step + ORDER.length) % ORDER.length]!
