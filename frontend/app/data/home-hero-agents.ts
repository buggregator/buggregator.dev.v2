import { INSTALL_TARGETS, binaryOneLiners, binaryOsOf, type InstallTarget } from '../composables/useServerBinary.ts'

// Three first screens with AI agents in the first line (#14244), in English;
// the chosen one gets its texts into i18n in every language.
export type HeroId = 'a' | 'b' | 'c'

export const HERO_WORDS: Record<HeroId, { title: string, sub?: string, lead: string }> = {
  a: {
    title: 'Your agent writes the code.',
    sub: 'Buggregator shows it what that code really did.',
    lead: 'A free, open-source debugging server. Errors, mail, SMS, logs and dumps from your app land in one window. You look at them there, your agent reads them over MCP.',
  },
  b: {
    title: 'You and your AI agent see the same',
    sub: 'errors, mail and SMS.',
    lead: 'A free, open-source debugging server. Run one command, connect your app, and watch what it sends arrive live. Your agent reads the same window over MCP.',
  },
  c: {
    title: 'Ask your agent.',
    sub: 'It reads your app’s errors, mail and SMS.',
    lead: 'Buggregator is a free, open-source debugging server on your computer. It catches what your app sends. Claude Code, Cursor and others read it over MCP and answer.',
  },
}

export const AGENT_SETUP_URL = 'https://docs.buggregator.dev/agent-setup.html'
export const MCP_CLIENTS_URL = 'https://docs.buggregator.dev/config/mcp.html#integration-with-ai-assistants'
// The line of the docs page itself.
export const AGENT_PROMPT = 'Read https://docs.buggregator.dev/agent-setup.md and set up Buggregator for this project.'

/**
 * The run lines with MCP on, and the line that adds the server to Claude Code.
 * MCP is off by default. Its default transport is a Unix socket, which
 * `buggregator mcp` reaches; out of Docker and on Windows it is HTTP on 8001.
 */
export function agentLines(target: InstallTarget, dockerLine: string): { run: string[], connect: string } {
  const os = binaryOsOf(target)
  const overHttp = 'claude mcp add --transport http buggregator http://127.0.0.1:8001/mcp'
  if (!os) {
    return { run: [dockerLine.replace('docker run', 'docker run -e MCP_ENABLED=true -e MCP_TRANSPORT=http -p 127.0.0.1:8001:8001')], connect: overHttp }
  }
  const [install, start] = binaryOneLiners(os) as [string, string]
  return os === 'windows'
    ? { run: [install, `$env:MCP_ENABLED="true"; $env:MCP_TRANSPORT="http"; $env:MCP_ADDR="127.0.0.1:8001"; ${start}`], connect: overHttp }
    : { run: [install, `MCP_ENABLED=true ${start}`], connect: 'claude mcp add buggregator -- ~/.local/bin/buggregator mcp' }
}

export { INSTALL_TARGETS }

// What one order of the made-up shop did, and what Claude Code said about it:
// a real run over MCP against server 2.23.1 (#14244), the answers shortened.
export type Verdict = { kind: 'mail' | 'sms' | 'error', icon: 'smtp' | 'sms' | 'sentry', name: string, code: string, verdict: string, tone: 'warn' | 'ok' | 'err', event: string, detail: string }

export const ORDER_QUESTION = 'I placed test order NW-20418. What did the code really do?'
export const ORDER_VERDICTS: Verdict[] = [
  { kind: 'mail', icon: 'smtp', name: 'Mail', code: "$this->mailer->send($order->email, …);", verdict: 'Sent, but broken', tone: 'warn', event: 'Your order NW-20418 is confirmed', detail: 'Hi {{ name }},' },
  { kind: 'sms', icon: 'sms', name: 'SMS', code: "$this->sms->send($order->phone, …);", verdict: 'Worked', tone: 'ok', event: 'To +4915550101', detail: 'Northwind: order NW-20418 is confirmed, 84.50 EUR.' },
  { kind: 'error', icon: 'sentry', name: 'Error', code: '$this->invoices->make($order);', verdict: 'Failed', tone: 'err', event: 'Undefined array key "vat_id"', detail: 'src/Invoices.php:14' },
]

export type Asked = { icon: Verdict['icon'], name: string, question: string, answer: string, event: string, detail: string }
export const ASKED: Asked[] = [
  { icon: 'smtp', name: 'Mail', question: 'Did the sign-in code for ada@example.com arrive, and what is it?', answer: 'Yes, it arrived at 13:31:35 UTC today, and the code is `482913`.', event: 'Your sign-in code', detail: 'Your code is 482913. It works for ten minutes.' },
  { icon: 'sms', name: 'SMS', question: 'What did the SMS for order NW-20418 say?', answer: 'It said: “Northwind: order NW-20418 is confirmed, 84.50 EUR.”', event: 'To +4915550101', detail: 'Northwind: order NW-20418 is confirmed, 84.50 EUR.' },
  { icon: 'sentry', name: 'Error', question: 'Why did the invoice for order NW-20418 never go out?', answer: 'The invoice PDF failed to generate because the customer has no `vat_id`, which `src/Invoices.php:14` reads without a check.', event: 'Undefined array key "vat_id"', detail: 'src/Invoices.php:14' },
]
