<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// The same data without an assistant. The samples were run against server
// 2.23.0 (#12110), the comments are their real output.
const SAMPLES: CodeTab[] = [
  {
    id: 'logs',
    label: 'Logs',
    code: `$ curl -G http://127.0.0.1:8000/api/logs \\
  -d search=NW-20418 -d level=error \\
  | jq -r '.data[].body'

# Payment failed for NW-20418: no answer from payments after 5.00 s`,
  },
  {
    id: 'errors',
    label: 'Errors',
    code: `$ curl 'http://127.0.0.1:8000/api/events?type=sentry&limit=1' \\
  | jq -r '.data[0].payload.exception.values[0].type'

# App\\Payment\\PaymentTimeout`,
  },
  {
    id: 'mail',
    label: 'Mail',
    code: `$ curl -G http://127.0.0.1:8000/api/smtp/messages/wait \\
  -d to=ada@example.com -d timeout=10s \\
  | jq -r .payload.subject

# Your sign-in code`,
  },
]
</script>

<template>
  <CodeTabs :tabs="SAMPLES" label="HTTP API" />
</template>
