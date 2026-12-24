import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// Run against server 2.23.0 (#12112); the comments under a command are its real
// output, for the jobs on the page.
export const ASK: CodeTab[] = [
  {
    id: 'longest',
    label: 'Longest wait',
    code: `# of the last 500 jobs tried once, the one that waited longest
$ curl -s '127.0.0.1:8000/api/sentry/queues/jobs?window=1h&limit=500' \\
  | jq -r '[.data[] | select(.attempts==1)] | max_by(.latency_ms)
    | "\\(.job) waited \\(.latency_ms) ms, ran \\(.duration_ms) ms"'

# App\\Jobs\\ResizePhoto waited 18924 ms, ran 925 ms`,
  },
  {
    id: 'ci',
    label: 'Check in CI',
    code: `# after your test run: exit code 1 when the last attempt of any job failed
$ curl -s '127.0.0.1:8000/api/sentry/queues/summary?window=15m' \\
  | jq -e '.failed == 0'

# false`,
  },
  {
    id: 'assistant',
    label: 'Your assistant',
    lang: 'js',
    code: `// your assistant calls the MCP tool queue_jobs
{ "status": "retried" }

// and gets, among other fields
{
  "job": "App\\\\Jobs\\\\RefundPayment",
  "status": "ok",
  "attempts": 3,
  "failed_attempts": 2,
  "duration_ms": 454
}`,
  },
]

export const SETUP: CodeTab[] = [
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'env',
    code: `SENTRY_LARAVEL_DSN=http://sentry@127.0.0.1:8000/1
SENTRY_TRACES_SAMPLE_RATE=1
SENTRY_TRACE_QUEUE_ENABLED=true`,
  },
  {
    id: 'config',
    label: 'config/sentry.php',
    lang: 'php',
    code: `'tracing' => [
    'queue_job_transactions' => env('SENTRY_TRACE_QUEUE_ENABLED', true),
    // ...
],`,
  },
  {
    id: 'php',
    label: 'PHP without Laravel',
    lang: 'phpFull',
    code: `use Sentry\\SentrySdk;
use Sentry\\Tracing\\{SpanContext, SpanStatus};

// in the app and in the worker: without the rate no job is sent
\\Sentry\\init(['dsn' => 'http://sentry@127.0.0.1:8000/1', 'traces_sample_rate' => 1.0]);

// where you queue the job; $request is the open transaction of the request
$span = $request->startChild(SpanContext::make()->setOp('queue.publish')
    ->setData(['messaging.message.id' => $job['id']]));
$job['trace'] = $span->toTraceparent();
$span->finish();

// in the worker, around every attempt
$attempt = \\Sentry\\startTransaction(\\Sentry\\continueTrace($job['trace'], '')
    ->setName($job['class'])
    ->setOp('queue.process')
    ->setData([
        'messaging.message.id' => $job['id'],
        'messaging.destination.name' => 'mail',
        'messaging.message.retry.count' => $job['retries'],
        'messaging.message.receive.latency' => $waitedMs,
    ]));
SentrySdk::getCurrentHub()->setSpan($attempt);
// run the job, then:
$attempt->setStatus(SpanStatus::ok()); // or internalError()
$attempt->finish();`,
  },
]
