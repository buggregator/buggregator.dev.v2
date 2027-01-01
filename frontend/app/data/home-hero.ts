// The first screen of the home page: one window for the person and the agent (#14267).

/** Adds Buggregator to Claude Code: MCP is on at the address of the page from server 2.24.0. */
export const CONNECT_CLAUDE = 'claude mcp add --transport http buggregator http://localhost:8000/mcp'

export const AGENT_SETUP_URL = 'https://docs.buggregator.dev/agent-setup.md'
/** What a person pastes to an agent; the same in every language. */
export const AGENT_PROMPT = `Use Buggregator to debug this: ${AGENT_SETUP_URL}`
export const MCP_CLIENTS_URL = 'https://docs.buggregator.dev/config/mcp.html#integration-with-ai-assistants'

export const HERO_SHOT = '/features/home/feed-agent.webp'

// What Claude Code found about one order of a made-up shop: a real run over
// MCP on the events of HERO_SHOT, shortened. `code` is a quote from the event.
export const ORDER_ANSWERS = [
  { id: 'mail', icon: 'smtp', code: 'Hi {{ name }},' },
  { id: 'sms', icon: 'sms' },
  { id: 'invoice', icon: 'sentry', code: 'src/Invoices.php:14' },
] as const satisfies ReadonlyArray<{ id: string, icon: string, code?: string }>
