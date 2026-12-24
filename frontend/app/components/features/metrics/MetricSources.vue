<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// How metrics get in: OpenTelemetry on the left, a Sentry SDK on the right.
const OTEL: CodeTab[] = [
  {
    id: 'node',
    label: 'Node.js',
    lang: 'js',
    code: `const meter = metrics.getMeter('checkout')
const orders = meter.createCounter('orders.placed', { unit: 'order' })
const time = meter.createHistogram('checkout.duration', { unit: 'ms' })

orders.add(1, { 'payment.method': 'card' })
time.record(212, { 'payment.method': 'card' })`,
  },
  {
    id: 'grpc',
    label: 'gRPC',
    lang: 'env',
    code: `OTEL_SERVICE_NAME=checkout
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4317
OTEL_EXPORTER_OTLP_PROTOCOL=grpc
OTEL_METRIC_EXPORT_INTERVAL=15000   # every 15 s, the default is 60 s`,
  },
  {
    id: 'http',
    label: 'HTTP',
    lang: 'env',
    code: `OTEL_SERVICE_NAME=checkout
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`,
  },
  {
    id: 'collector',
    label: 'Collector',
    lang: 'yaml',
    code: `exporters:
  otlphttp:
    endpoint: http://127.0.0.1:8000

service:
  pipelines:
    metrics:
      receivers: [otlp]
      exporters: [otlphttp]`,
  },
]

const SENTRY: CodeTab[] = [{
  id: 'sentry',
  label: 'PHP',
  lang: 'php',
  code: `// sentry/sentry 4.20 or newer
\\Sentry\\init(['dsn' => 'http://demo@127.0.0.1:8000/1']);

\\Sentry\\traceMetrics()->count('cart.items_added', 1);
\\Sentry\\traceMetrics()->distribution('page.render', 64,
    unit: \\Sentry\\Unit::millisecond());`,
}]
</script>

<template>
  <div class="sources">
    <div>
      <h3>OpenTelemetry</h3>
      <CodeTabs :tabs="OTEL" label="OpenTelemetry" />
    </div>
    <div>
      <h3>Sentry SDK</h3>
      <CodeTabs :tabs="SENTRY" label="Sentry SDK" />
    </div>
  </div>
</template>

<style scoped>
.sources {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.sources h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

@media (max-width: 899px) {
  .sources {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
