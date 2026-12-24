<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// Five ways to send the calls, and two questions a script or a test asks.
// All of them ran against server 2.23.0 (#12110, #12136).
const APP: CodeTab[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    lang: 'python',
    code: `from openai import DefaultHttpxClient, OpenAI

client = OpenAI(
    http_client=DefaultHttpxClient(
        proxy='http://127.0.0.1:8080',
        verify=False,  # development only
    ),
)`,
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    lang: 'python',
    code: `from anthropic import Anthropic, DefaultHttpxClient

client = Anthropic(
    http_client=DefaultHttpxClient(
        proxy='http://127.0.0.1:8080',
        verify=False,  # development only
    ),
)`,
  },
  {
    id: 'node',
    label: 'Node.js',
    lang: 'env',
    code: `# Node 22.21 or 24 and newer. The code stays as it is.
NODE_USE_ENV_PROXY=1 \\
HTTP_PROXY=http://127.0.0.1:8080 \\
HTTPS_PROXY=http://127.0.0.1:8080 \\
NODE_TLS_REJECT_UNAUTHORIZED=0 \\
node app.js`,
  },
  {
    id: 'sentry',
    label: 'Sentry SDK',
    lang: 'python',
    code: `import sentry_sdk

sentry_sdk.init(
    dsn='http://sentry@127.0.0.1:8000/1',
    traces_sample_rate=1.0,
    send_default_pii=True,  # record prompts, SDK 2.x
)`,
  },
  {
    id: 'otel',
    label: 'OpenTelemetry',
    lang: 'env',
    code: `OTEL_SERVICE_NAME=assistant \\
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:8000 \\
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf \\
OTEL_METRICS_EXPORTER=none \\
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=span_only \\
opentelemetry-instrument python app.py`,
  },
]

const SCRIPT: CodeTab[] = [{
  id: 'api',
  label: 'curl',
  lang: 'sh',
  code: `# What did this chat cost?
curl 'http://127.0.0.1:8000/api/genai/stats?conversation_id=chat-20418' \\
  | jq -c '.total | [.calls, .errors, .input_tokens, .cost_usd]'
# [6,1,1446,0.0002823]

# Which calls failed in the last hour?
curl 'http://127.0.0.1:8000/api/genai/calls?has_error=true&window=1h'`,
}]
</script>

<template>
  <div class="llm-in-code">
    <div>
      <h3>Your app</h3>
      <CodeTabs :tabs="APP" label="Ways to send calls" />
    </div>
    <div>
      <h3>Your script or test asks</h3>
      <CodeTabs :tabs="SCRIPT" label="Questions to the API" />
    </div>
  </div>
</template>

<style scoped>
.llm-in-code {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.llm-in-code h3 {
  margin-bottom: 12px;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.35;
}

@media (max-width: 899px) {
  .llm-in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
