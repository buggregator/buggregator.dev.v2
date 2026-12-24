// Samples that stand on the page twice: in the code section and in Setup.
export const OTEL_ENV = `OTEL_SERVICE_NAME=checkout
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`

export const LARAVEL_SAMPLE = `SENTRY_LARAVEL_DSN=http://sentry@127.0.0.1:8000/1
SENTRY_TRACES_SAMPLE_RATE=1.0   # every trace while you develop`
