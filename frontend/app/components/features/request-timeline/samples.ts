import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// Run against server 2.23.0 (#12109): the Monolog processor with Monolog 3.14
// and Sentry PHP 4.40, Inspector PHP 3.19. From the docs: the Laravel ones.

export const TRACE_ID_SAMPLES: CodeTab[] = [
  { id: 'monolog', label: 'Monolog', lang: 'php', code: `// Monolog 3 and the Sentry PHP SDK
$logger->pushProcessor(function (LogRecord $record) {
    $span = SentrySdk::getCurrentHub()->getSpan();
    $record->extra['trace_id'] =
        (string) $span?->getTraceId();

    return $record;
});` },
  { id: 'mail', label: 'Mail', lang: 'php', code: `// a Laravel Mailable
public function headers(): Headers
{
    $id = SentrySdk::getCurrentHub()
        ->getSpan()?->getTraceId();

    return new Headers(
        text: $id ? ['X-Trace-Id' => (string) $id] : [],
    );
}` },
  { id: 'http-dumps', label: 'HTTP dumps', lang: 'php', code: `// Laravel's Http:: client adds sentry-trace by itself.
// Any other client: send one of these headers
X-Trace-Id: 7c1e4b9a2f6d4e0c8a35b1d2f0e79a64
traceparent: 00-7c1e4b9a2f6d4e0c8a35b1d2f0e79a64-b4b4b4b4b4b4b4b4-01` },
]

export const INSPECTOR_SAMPLES: CodeTab[] = [
  { id: 'php', label: 'PHP', lang: 'php', code: `use Inspector\\Configuration;
use Inspector\\Inspector;

$config = new Configuration('test'); // any key works
$config->setUrl('http://inspector@127.0.0.1:8000');
$inspector = new Inspector($config);

$inspector->startTransaction('GET /admin/orders');
$inspector->addSegment(fn () => $orders->load(),
    'mysql', 'select * from \`orders\`');` },
  { id: 'laravel', label: 'Laravel', lang: 'env', code: `INSPECTOR_URL=http://inspector@127.0.0.1:8000
INSPECTOR_API_KEY=test
INSPECTOR_INGESTION_KEY=test
INSPECTOR_ENABLE=true` },
  { id: 'laravel-web', label: 'bootstrap/app.php', lang: 'php', code: `use Illuminate\\Foundation\\Configuration\\Middleware;
use Inspector\\Laravel\\Middleware\\WebRequestMonitoring;

// Laravel 11 and newer: without it no web request arrives
// inside the Application::configure(...) chain
->withMiddleware(function (Middleware $middleware): void {
    $middleware
        ->appendToGroup('web', WebRequestMonitoring::class)
        ->appendToGroup('api', WebRequestMonitoring::class);
})` },
]

export const SENTRY_ENV: CodeTab = { id: 'laravel', label: 'Laravel', lang: 'env', code: `SENTRY_LARAVEL_DSN=http://sentry@127.0.0.1:8000/1
SENTRY_TRACES_SAMPLE_RATE=1.0
# the file and line of every query, not only of slow ones
SENTRY_TRACE_SQL_ORIGIN_THRESHOLD_MS=0` }

export const API_SAMPLE: CodeTab = { id: 'api', label: 'curl', lang: 'sh', code: `# the trace; repeated queries are in "n_plus_one"
$ curl -s '127.0.0.1:8000/api/traces/7c1e4b9a2f6d4e0c8a35b1d2f0e79a64'
# logs, mails and HTTP dumps of the same request
$ curl -s '127.0.0.1:8000/api/events?window=all&trace=7c1e4b9a2f6d4e0c8a35b1d2f0e79a64'` }
