<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import { LARAVEL_SAMPLE, OTEL_ENV } from './samples'

// How traces get in, and how a script reads them. The samples were run
// against server 2.23.0 (#12109, Laravel #12139).
const SEND: CodeTab[] = [
  {
    id: 'otel',
    label: 'OpenTelemetry',
    lang: 'env',
    code: `${OTEL_ENV}

# Node.js without touching the code
$ npm i @opentelemetry/api @opentelemetry/auto-instrumentations-node
$ node --require @opentelemetry/auto-instrumentations-node/register app.js`,
  },
  { id: 'laravel', label: 'Laravel', lang: 'env', code: LARAVEL_SAMPLE },
  {
    id: 'node',
    label: 'Node.js, Sentry',
    lang: 'js',
    code: `Sentry.init({
  dsn: 'http://sentry@127.0.0.1:8000/1',
  tracesSampleRate: 1.0,
})`,
  },
  {
    id: 'sentry-after-otel',
    label: 'Sentry after OTel',
    lang: 'php',
    code: `// OpenTelemetry sends traceparent, the Sentry PHP SDK reads sentry-trace.
// This joins a Sentry service to the trace of an OpenTelemetry one:
[, $trace, $span] = explode('-', $_SERVER['HTTP_TRACEPARENT']);
$context = \\Sentry\\continueTrace("$trace-$span-1", '');

$transaction = \\Sentry\\startTransaction($context->setName('POST /charges'));`,
  },
]

const ASK: CodeTab[] = [{
  id: 'ask',
  label: 'curl',
  lang: 'sh',
  code: `$ curl -s '127.0.0.1:8000/api/traces?has_errors=1&sort=duration&window=1h' \\
  | jq '.data[0] | {transaction_name, duration_ms, error_count, services},
        (.preview_spans[0] | {description, duration_ms})'

# {
#   "transaction_name": "POST /api/checkout",
#   "duration_ms": 6271,
#   "error_count": 6,
#   "services": ["gateway", "checkout", "payments"]
# }
# {
#   "description": "POST provider /v1/captures",
#   "duration_ms": 6171
# }`,
}]
</script>

<template>
  <div class="in-code">
    <div>
      <h3>Your services send</h3>
      <CodeTabs :tabs="SEND" label="Send traces" />
    </div>
    <div>
      <h3>Your script or assistant asks</h3>
      <CodeTabs :tabs="ASK" label="Read traces" />
    </div>
  </div>
</template>

<style scoped>
.in-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.in-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
