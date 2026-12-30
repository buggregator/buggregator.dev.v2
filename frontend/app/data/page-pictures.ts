import type { FeatureId } from './features'

// The picture behind the first screen of a page: one line per page, the files
// are public/brand/pages/<page>.svg and <page>-phone.svg, drawn 2560 and 760 px
// wide and centred. A page without a line has none.
export type PagePicture = {
  // The ground of the first screen, dark without it. A demo in it stays dark.
  tone?: 'blue' | 'light'
  // Beetles of the picture can be clicked.
  isAlive?: boolean
  // Where they fly to, away from the text.
  away?: 'left' | 'right' | ''
  // Ends softly above the content, for a strip at the top.
  isFading?: boolean
  // No picture on a phone.
  isWideOnly?: boolean
}

export type PageId = FeatureId | 'tips' | 'cases' | 'sponsors'

// Every page has its own: neighbours in the menu are never alike. Drawn by
// scripts/brand/scenes.cjs, which keeps the same list.
export const PAGE_PICTURES: Partial<Record<PageId, PagePicture>> = {
  // One beetle, close
  sentry: { isAlive: true },
  // Three signals run together into one
  opentelemetry: { tone: 'blue' },
  // Steps of a trace, each beetle walked its own time
  traces: { isAlive: true },
  // One beetle at every moment, on one scale
  requestTimeline: {},
  // A wall of shells, one stays outside
  csp: { isAlive: true },
  // The call tree, the heavy call is lit
  profiler: { isAlive: true },
  // Hills of memory, the beetle on the peak
  inspector: { tone: 'blue' },
  // A chart counted out in beetles
  metrics: { isAlive: true },
  // The pause sign
  xdebug: { isAlive: true },
  // Everything that falls is caught
  httpDumps: { isAlive: true },
  // Calls on their wires, one held at the gate
  proxy: { tone: 'blue' },
  // Answers that are not there yet, one is
  mock: {},
  // Loose braces fly in, a card stands ready
  plugins: { isAlive: true },
  // A value inside a value inside a value
  dumps: {},
  // Sheets of paper, the beetle on top
  htmlPages: { tone: 'light', isAlive: true },
  // A dense stream of lines
  logs: { isAlive: true },
  // Nose to tail in a queue
  queues: { isAlive: true },
  // Round the clock, one hour nobody came
  cron: { tone: 'blue' },
  // Letters on the wing
  email: { tone: 'light' },
  // Echo of what was sent
  sms: {},
  // One calls, rings of beetles hear
  broadcast: { tone: 'blue' },
  // A question and an answer being typed
  llm: {},
  // Legs that reach every tool
  mcp: { tone: 'blue' },
  // Tiny ones: a test run, one failed
  testing: {},
  // A crowd above, yours below
  feedFilters: { isAlive: true },
  // Every team in its own braces
  teams: { isAlive: true },
  // A flight in formation, one leads
  webhooks: { tone: 'blue' },
  // They look over the edge of the window
  jetbrains: { isAlive: true },
  // A glass over the crowd
  tips: { isAlive: true },
  // A heart
  sponsors: { isAlive: true },
}
