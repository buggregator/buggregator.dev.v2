// What happens to an event with BROADCAST_UPSTREAM unset, set, and set to a
// server that is down. Answers recorded from server 2.23.0 with Laravel Reverb 1.15 (#12168).
export type PipeId = 'off' | 'on' | 'down'
export type PipeTone = 'ok' | 'warn' | 'error'
export type PipeNode = {
  id: 'backend' | 'buggregator' | 'reverb' | 'browser'
  title: string
  text: string
  value?: string
  note: string
  tone?: PipeTone
  // The line to the next node: the event goes on, or fails there.
  line?: 'go' | 'stop'
  look?: 'idle' | 'dead'
  // The steps of the order the browser shows, out of four.
  progress?: number
}
export type Pipe = { summary: string, answer: string, kept: string, nodes: PipeNode[] }

const backend: PipeNode = { id: 'backend', title: 'Your backend', text: 'sends the event as always', value: 'POST /apps/1001/events', note: 'order.status, signed', line: 'go' }
const waiting: PipeNode = { id: 'browser', title: 'The browser', text: 'waits', note: 'still Packed', tone: 'warn', look: 'idle', progress: 2 }
const stored = '12:47 order.status'

export const PIPES: Record<PipeId, Pipe> = {
  off: {
    summary: 'The browser gets nothing. Fine for a test of the backend.',
    answer: '200  {}',
    kept: 'Stored',
    nodes: [
      backend,
      { id: 'buggregator', title: 'Buggregator', text: 'keeps it and answers «ok» itself', value: stored, note: 'not sent on' },
      { id: 'reverb', title: 'Reverb', text: 'hears nothing', value: ':8080', note: 'no request', look: 'idle' },
      waiting,
    ],
  },
  on: {
    summary: 'The browser stays up to date. Buggregator adds the answer of the real server to the event.',
    answer: '200  {}   (the answer of Reverb)',
    kept: 'Stored, with «200 in 8 ms» from the real server',
    nodes: [
      backend,
      { id: 'buggregator', title: 'Buggregator', text: 'keeps it, sends the same bytes on', value: stored, note: '200 in 8 ms', tone: 'ok', line: 'go' },
      { id: 'reverb', title: 'Reverb', text: 'checks the signature', value: ':8080', note: 'still valid', tone: 'ok', line: 'go' },
      { id: 'browser', title: 'The browser', text: 'moves on', note: 'Shipped', tone: 'ok', progress: 3 },
    ],
  },
  down: {
    summary: 'Your app fails, as it would without Buggregator. The event is kept, so you still see what it said.',
    answer: '502  {"error":"Buggregator could not reach the broadcast upstream: dial tcp 127.0.0.1:8080: connect: connection refused"}',
    kept: 'Stored, with the reason why it went no further',
    nodes: [
      backend,
      { id: 'buggregator', title: 'Buggregator', text: 'keeps it, tries for up to 5 seconds', value: stored, note: 'connection refused', tone: 'error', line: 'stop' },
      { id: 'reverb', title: 'Reverb', text: 'does not answer', value: ':8080', note: 'down', tone: 'error', look: 'dead' },
      waiting,
    ],
  },
}
