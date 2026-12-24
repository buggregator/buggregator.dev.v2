import { DEFAULT_PORT, OUTCOMES, TLS_OUTCOMES, type AppId, type Failure, type Outcome, type PortChoice, type Protocol } from './otlp-runs.ts'

// The settings of the app in the hero, and what they lead to.
export type Address = { protocol: Protocol, port: PortChoice, isTls: boolean }
export type OtlpSetup = Address & { app: AppId, isVerbose: boolean }

export const FIRST_SETUP: OtlpSetup = { app: 'node', protocol: 'http/protobuf', port: '4318', isTls: false, isVerbose: false }

export const EXAMPLES: Array<{ label: string, address: Address }> = [
  { label: 'It arrives', address: { protocol: 'http/protobuf', port: '4318', isTls: false } },
  { label: 'Wrong port', address: { protocol: 'http/protobuf', port: '4317', isTls: false } },
  { label: 'gRPC to the HTTP port', address: { protocol: 'grpc', port: '4318', isTls: false } },
  { label: 'https', address: { protocol: 'http/protobuf', port: '4318', isTls: true } },
  { label: 'No address at all', address: { protocol: 'http/protobuf', port: 'none', isTls: false } },
]

export function outcomeOf({ protocol, port, isTls }: Address): Outcome {
  return isTls && port !== 'none' ? TLS_OUTCOMES[protocol] : OUTCOMES[protocol][port]
}

/** The port the data really goes to. */
export const portOf = ({ protocol, port }: Address) => (port === 'none' ? DEFAULT_PORT[protocol] : port)

/** The value of OTEL_EXPORTER_OTLP_ENDPOINT; none when it is not set. */
export const endpointOf = ({ port, isTls }: Address) => (port === 'none' ? undefined : `${isTls ? 'https' : 'http'}://127.0.0.1:${port}`)

/** Without an address there is no scheme to choose. */
export const withPort = (setup: OtlpSetup, port: PortChoice): OtlpSetup => ({ ...setup, port, isTls: port === 'none' ? false : setup.isTls })

export const isSameAddress = (a: Address, b: Address) => a.protocol === b.protocol && a.port === b.port && a.isTls === b.isTls

export type Fix = { reason: string, label: string, change: Partial<Address> }

const TLS_FIX: Fix = { reason: 'The app asks for TLS. Buggregator answers without it.', label: 'Use http://', change: { isTls: false } }

/** Why nothing arrived, and the one setting that helps. */
export function fixFor(failure: Failure, port: string): Fix {
  if (failure === 'httpToGrpc') return { reason: 'Port 4317 speaks gRPC, the app sends HTTP.', label: 'Use port 4318', change: { port: '4318' } }
  if (failure === 'grpcToHttp') return { reason: `The app speaks gRPC, port ${port} takes HTTP.`, label: 'Use port 4317', change: { port: '4317' } }
  return TLS_FIX
}
