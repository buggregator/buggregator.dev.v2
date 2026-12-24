// «Run it, then point your app at it» on the home page: a snippet per stack
// and the ports it uses. Snippets are code, the same in every language.

export type Stack = { id: string, label: string, file: string, code: string }

export const STACKS: Stack[] = [
  { id: 'laravel', label: 'Laravel', file: '.env', code: `SENTRY_LARAVEL_DSN=http://sentry@127.0.0.1:8000/1
VAR_DUMPER_SERVER=127.0.0.1:9912
MAIL_HOST=127.0.0.1
MAIL_PORT=1025` },
  { id: 'symfony', label: 'Symfony', file: '.env', code: `SENTRY_DSN=http://sentry@127.0.0.1:8000/1
VAR_DUMPER_FORMAT=server
VAR_DUMPER_SERVER=127.0.0.1:9912` },
  { id: 'spiral', label: 'Spiral', file: '.env', code: `SENTRY_DSN=http://sentry@127.0.0.1:8000/1
PROFILER_ENDPOINT=http://profiler@127.0.0.1:8000
VAR_DUMPER_FORMAT=server
VAR_DUMPER_SERVER=127.0.0.1:9912` },
  { id: 'php', label: 'Any PHP', file: '.env', code: `SENTRY_DSN=http://sentry@127.0.0.1:8000/1
VAR_DUMPER_FORMAT=server
VAR_DUMPER_SERVER=127.0.0.1:9912` },
  { id: 'node', label: 'Node.js', file: 'app.js', code: `Sentry.init({ dsn: "http://sentry@127.0.0.1:8000/1", tracesSampleRate: 1.0, enableLogs: true });

nodemailer.createTransport({ host: "127.0.0.1", port: 1025, secure: false });` },
  { id: 'browser', label: 'Browser JS', file: 'main.js', code: `Sentry.init({
  dsn: "http://sentry@127.0.0.1:8000/1",
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 1.0,
});` },
  { id: 'python', label: 'Python', file: 'app.py', code: `from sentry_sdk.integrations.logging import LoggingIntegration

# sentry-sdk 3.x; in 2.x: enable_logs=True instead of integrations
sentry_sdk.init(
    dsn="http://sentry@127.0.0.1:8000/1", traces_sample_rate=1.0,
    integrations=[LoggingIntegration()],
)

smtplib.SMTP("127.0.0.1", 1025)` },
  { id: 'go', label: 'Go', file: 'main.go', code: `sentry.Init(sentry.ClientOptions{
    Dsn: "http://sentry@127.0.0.1:8000/1", EnableTracing: true, TracesSampleRate: 1.0,
})
defer sentry.Flush(2 * time.Second)` },
  { id: 'java', label: 'Java', file: 'application.properties', code: `spring.mail.host=127.0.0.1
spring.mail.port=1025
sentry.dsn=http://sentry@127.0.0.1:8000/1
sentry.traces-sample-rate=1.0
sentry.logs.enabled=true` },
  { id: 'otel', label: 'OpenTelemetry', file: '.env', code: `OTEL_SERVICE_NAME=checkout
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4317
OTEL_EXPORTER_OTLP_PROTOCOL=grpc` },
]

// What each is for: home.start.port.p<port>.
export const PORTS = [8000, 1025, 9912, 9913, 4317, 4318, 8080]

export type PortPiece = { text: string, isPort?: boolean }

/** The snippet cut at its ports, so that they can be marked; joined it is the snippet. */
export function portPieces(code: string): PortPiece[] {
  return code.split(new RegExp(String.raw`\b(${PORTS.join('|')})\b`))
    .map((text, i) => (i % 2 ? { text, isPort: true } : { text }))
    .filter(p => p.text)
}

/** The ports a stack talks to; the interface on 8000 is always one of them. */
export const portsOf = (code: string) =>
  new Set([8000, ...portPieces(code).filter(p => p.isPort).map(p => Number(p.text))])
