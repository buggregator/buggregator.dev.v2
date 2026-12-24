// What an app gets for each protocol, port and scheme. Every line was copied
// from a run of the real SDKs (#12159), long ones are cut with «…». A new
// server version: run them again, then change RUN_ON.
export const RUN_ON = {
  server: '2.23.0',
  node: 'auto-instrumentations-node 0.85.0, exporters 0.303.0',
  java: 'Java agent 2.34.0',
  python: 'opentelemetry-python 1.46.2',
  collector: 'Collector contrib 0.167.0',
} as const

export type AppId = 'node' | 'java'
export type Protocol = 'http/protobuf' | 'grpc'
// `none`: OTEL_EXPORTER_OTLP_ENDPOINT is not set.
export type PortChoice = '4317' | '4318' | '8000' | 'none'
// Why the data is lost: HTTP sent to the gRPC port, gRPC to an HTTP port, TLS.
export type Failure = 'httpToGrpc' | 'grpcToHttp' | 'httpTls' | 'grpcTls'
export type Outcome = 'arrives' | Failure

// Without TLS.
export const OUTCOMES: Record<Protocol, Record<PortChoice, Outcome>> = {
  'grpc': { 4317: 'arrives', 4318: 'grpcToHttp', 8000: 'grpcToHttp', none: 'arrives' },
  'http/protobuf': { 4317: 'httpToGrpc', 4318: 'arrives', 8000: 'arrives', none: 'arrives' },
}

// No port answers TLS. The run used 4317 and 4318; 8000 speaks plain HTTP too.
export const TLS_OUTCOMES: Record<Protocol, Failure> = { 'grpc': 'grpcTls', 'http/protobuf': 'httpTls' }

// Where the SDK sends when no address is set.
export const DEFAULT_PORT: Record<Protocol, PortChoice> = { 'grpc': '4317', 'http/protobuf': '4318' }

// What the app prints. Node prints it only with OTEL_LOG_LEVEL=error.
export const PRINTED: Record<AppId, Record<Failure, string>> = {
  node: {
    httpToGrpc: 'OTLPExporterError: Unsupported Media Type',
    grpcToHttp: 'Error: 14 UNAVAILABLE: No connection established. Last error: Protocol error',
    httpTls: 'Error: write EPROTO … SSL routines: tls_get_more_records: packet length too long',
    grpcTls: '14 UNAVAILABLE: No connection established. Last error: … Setting the TLS ServerName to an IP address is not permitted.',
  },
  java: {
    httpToGrpc: 'WARN HttpExporter - Failed to export 14 metrics. Server responded with HTTP status code 415. Error message: Response body: this port takes OTLP over gRPC (OTEL_EXPORTER_OTLP_PROTOCOL=grpc); send OTLP over HTTP to port 4318 or 8000',
    grpcToHttp: 'ERROR GrpcExporter - Failed to export 14 metrics. The request could not be executed. java.io.IOException: FRAME_SIZE_ERROR: 4740180',
    httpTls: 'ERROR HttpExporter - Failed to export 12 metrics. The request could not be executed. javax.net.ssl.SSLException: Unsupported or unrecognized SSL message',
    grpcTls: 'ERROR GrpcExporter - Failed to export 13 metrics. The request could not be executed. javax.net.ssl.SSLException: Unsupported or unrecognized SSL message',
  },
}

// One checkout of order NW-20418, as each SDK reports it.
export const ARRIVED: Record<AppId, { trace: string, seconds: string, spans: number, metrics: number, metricValue: string, metricsAbout: string }> = {
  node: { trace: 'POST /api/checkout', seconds: '5.05 s', spans: 6, metrics: 17, metricValue: '5.05 s', metricsAbout: 'the event loop to the heap' },
  java: { trace: 'POST', seconds: '5.78 s', spans: 3, metrics: 19, metricValue: '5.11 s', metricsAbout: 'threads to garbage collection' },
}

export const LOG_LINES = [
  { level: 'INFO', text: 'Checkout started for order NW-20418, 84.50 EUR' },
  { level: 'WARN', text: 'payments is slow: no answer after 3 s' },
  { level: 'ERROR', text: 'Payment failed for NW-20418: no answer from payments after 5.00 s' },
] as const
