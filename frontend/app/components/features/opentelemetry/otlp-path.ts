// Where an SDK sends each signal over HTTP, and what Buggregator does with it.
// The rules of the OpenTelemetry specification, checked with Node and Python;
// the server's side is otlpSignalOf and serveOTLPHTTP of 2.23.0.
export const SIGNALS = ['traces', 'logs', 'metrics'] as const
export type Signal = typeof SIGNALS[number]

// `all`: OTEL_EXPORTER_OTLP_ENDPOINT, `one`: OTEL_EXPORTER_OTLP_TRACES_ENDPOINT.
export type EndpointVariable = 'all' | 'one'

export const PATH_EXAMPLES: Array<{ label: string, variable: EndpointVariable, address: string }> = [
  { label: 'The address only', variable: 'all', address: 'http://127.0.0.1:8000' },
  { label: 'Path written by hand', variable: 'all', address: 'http://127.0.0.1:8000/v1/traces' },
  { label: 'One signal, no path', variable: 'one', address: 'http://127.0.0.1:8000' },
  { label: 'One signal, full path', variable: 'one', address: 'http://127.0.0.1:8000/v1/traces' },
]

export type Verdict = {
  tone: 'ok' | 'warn' | 'error'
  text: string
  // The path of the HTTP dump the request becomes.
  dumpPath?: string
}
export type Route = {
  signal: Signal
  // The address as written, and what the SDK adds to it.
  written: string
  added: string
  verdict: Verdict
}

const error = (text: string): Verdict => ({ tone: 'error', text })
const NOT_STORED = 'Not stored as OpenTelemetry.'

function parse(address: string): URL | null {
  try {
    return new URL(address)
  }
  catch {
    return null
  }
}

// The signal a path of the main port is for: /v1/traces or
// /api/<project>/integration/otlp/v1/traces, slashes at the end do not matter.
function signalOfPath(path: string): string | undefined {
  return /^(?:\/api\/.*?\/integration\/otlp)?\/v1\/(traces|logs|metrics)$/.exec(path.replace(/\/+$/, ''))?.[1]
}

function verdictOnPath(signal: Signal, found: string | undefined): Verdict | null {
  if (!found) return null
  return found === signal ? { tone: 'ok', text: 'Arrives.' } : error(`This path takes ${found}, not ${signal}.`)
}

export function verdictOf(address: string, signal: Signal): Verdict {
  const url = parse(address)
  if (!url) return error('Not a complete address.')
  if (!/^https?:$/.test(url.protocol)) return error('The address starts with http://.')
  if (url.protocol === 'https:') return error('Lost: Buggregator answers without TLS.')
  const path = url.pathname
  switch (url.port || '80') {
    case '4317':
      return error('Refused, 415: this port takes gRPC.')
    case '4318':
      return verdictOnPath(signal, /^\/v1\/(traces|logs|metrics)$/.exec(path)?.[1]) ?? error('Lost: 404 page not found.')
    case '8000':
      return verdictOnPath(signal, signalOfPath(path))
        ?? (path.startsWith('/api/') ? { tone: 'warn', text: NOT_STORED } : { tone: 'warn', text: `${NOT_STORED} It shows up in HTTP dumps.`, dumpPath: path })
    default:
      return { tone: 'warn', text: `Buggregator does not listen on ${url.port || '80'} unless you moved it there.` }
  }
}

// The address of one signal is used as it is; an empty path is «/».
function asSent(address: string): string {
  return parse(address)?.pathname === '/' && !address.endsWith('/') ? `${address}/` : address
}

/** Three requests, one per signal, for what is written in the variable. */
export function routesFor(variable: EndpointVariable, input: string): Route[] {
  const address = input.trim()
  return SIGNALS.map((signal) => {
    let written = address.replace(/\/+$/, '')
    let added = `/v1/${signal}`
    if (variable === 'one') {
      // The variable of the traces says nothing about the other two.
      written = signal === 'traces' ? asSent(address) : `http://localhost:4318/v1/${signal}`
      added = ''
    }
    return { signal, written, added, verdict: verdictOf(written + added, signal) }
  })
}
