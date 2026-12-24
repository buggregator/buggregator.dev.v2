import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// Run with the versions in otlp-runs.ts (#12159).
export const START: CodeTab[] = [
  {
    id: 'node',
    label: 'Node.js',
    code: `$ npm i @opentelemetry/api @opentelemetry/auto-instrumentations-node

# spans, metrics and the lines of your logger
$ node --require @opentelemetry/auto-instrumentations-node/register app.js`,
  },
  {
    id: 'python',
    label: 'Python',
    code: `$ pip install opentelemetry-distro opentelemetry-exporter-otlp
$ opentelemetry-bootstrap -a install

# Python sends gRPC unless you set the protocol: port 4317
$ opentelemetry-instrument python app.py`,
  },
  {
    id: 'java',
    label: 'Java',
    code: `# one file, no change in the build
$ curl -LO https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar

$ java -javaagent:opentelemetry-javaagent.jar -jar app.jar`,
  },
]

// The answer is a comment, so a copied sample still runs.
export const ASK: CodeTab = {
  id: 'ask',
  label: 'curl',
  code: `$ curl -s 'http://127.0.0.1:8000/api/logs?source=otel&service=checkout&level=error' \\
  | jq '.data[0] | {level, body, trace_id}'
# {
#   "level": "error",
#   "body": "Payment failed for NW-20418: no answer from payments after 5.00 s",
#   "trace_id": "7c1e4b9a2f6d4e0c8a35b1d2f0e79a64"
# }

# /api/traces takes source and service too`,
}

const env = (protocol: string, endpoint: string) => `OTEL_SERVICE_NAME=checkout
OTEL_EXPORTER_OTLP_PROTOCOL=${protocol}
OTEL_EXPORTER_OTLP_ENDPOINT=${endpoint}`

export const SET_ADDRESS: CodeTab[] = [
  { id: 'http', label: 'HTTP', lang: 'env', code: env('http/protobuf', 'http://127.0.0.1:4318') },
  { id: 'grpc', label: 'gRPC', lang: 'env', code: env('grpc', 'http://127.0.0.1:4317') },
  { id: 'compose', label: 'Docker Compose', lang: 'env', code: env('http/protobuf', 'http://buggregator:4318') },
]
