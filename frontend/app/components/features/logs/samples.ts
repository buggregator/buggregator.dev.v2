import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// How logs get in. Every sample was run against server 2.23.0 (#12170). They
// stand on the page twice: in the code section and in Setup.
export const MONOLOG: CodeTab = {
  id: 'monolog',
  label: 'Monolog',
  lang: 'php',
  code: `$handler = new SocketHandler('tcp://127.0.0.1:9913');
$handler->setFormatter(new JsonFormatter());

$log = new Logger('mail', [$handler]);
$log->info('Sent payment-failed', ['order' => 'NW-20418']);`,
}

export const LARAVEL: CodeTab = {
  id: 'laravel',
  label: 'Laravel',
  lang: 'php',
  code: `// config/logging.php, channels. Then LOG_CHANNEL=buggregator in .env
'buggregator' => [
    'driver' => 'monolog',
    'level' => 'debug',
    'handler' => \\Monolog\\Handler\\SocketHandler::class,
    'formatter' => \\Monolog\\Formatter\\JsonFormatter::class,
    'handler_with' => ['connectionString' => '127.0.0.1:9913'],
],`,
}

export const SENTRY: CodeTab = {
  id: 'sentry',
  label: 'Sentry',
  lang: 'js',
  code: `Sentry.init({
  dsn: 'http://sentry@127.0.0.1:8000/1',
  enableLogs: true,
})
Sentry.logger.info('Pay clicked', { cart: 'c_8812' })`,
}

export const OTEL: CodeTab = {
  id: 'otel',
  label: 'OpenTelemetry',
  lang: 'env',
  code: `OTEL_SERVICE_NAME=payments
OTEL_LOGS_EXPORTER=otlp
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`,
}

export const ASK: CodeTab = {
  id: 'ask',
  label: 'curl',
  lang: 'sh',
  code: `$ curl -s '127.0.0.1:8000/api/logs?search=captured+20418&window=1h' \\
  | jq '.data[] | {timestamp, source, service_name, body}'

# {
#   "timestamp": "2026-12-24T08:32:10.381Z",
#   "source": "otel",
#   "service_name": "payments",
#   "body": "Payment captured for NW-20418: 84.50 EUR, provider answered in 6.17 s"
# }

# errors of the last hour, as a number
$ curl -s '127.0.0.1:8000/api/logs?level=error&window=1h' | jq .meta.total
# 28`,
}
