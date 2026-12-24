<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// How a request gets in and how a test waits for it. Run against server
// 2.23.0 (#12111).
const SEND: CodeTab[] = [
  {
    id: 'address',
    label: 'Address',
    lang: 'env',
    code: `# .env of your dev environment, no code to change
WEBHOOK_URL=http://http-dump@127.0.0.1:8000/webhooks/orders`,
  },
  {
    id: 'header',
    label: 'Header',
    lang: 'sh',
    code: `# Any path, any method: this header makes it a dump
$ curl http://127.0.0.1:8000/webhooks/orders \\
  -H 'X-Buggregator-Event: http-dump' \\
  -H 'Content-Type: application/json' \\
  -d '{"event":"order.paid","order":"NW-20418"}'`,
  },
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'php',
    code: `Http::withHeaders(['X-Buggregator-Event' => 'http-dump'])
    ->post('http://127.0.0.1:8000/webhooks/orders', [
        'event' => 'order.paid',
        'order' => 'NW-20418',
    ]);`,
  },
]

const WAIT: CodeTab[] = [{
  id: 'wait',
  label: 'curl',
  lang: 'sh',
  code: `CURSOR=$(curl -s http://127.0.0.1:8000/api/events/cursor \\
  | jq -r .cursor)

# Your test pays for the order here

curl -s -G http://127.0.0.1:8000/api/events/wait \\
  --data-urlencode "type=http-dump" \\
  --data-urlencode "q=order.paid NW-20418" \\
  --data-urlencode "since=$CURSOR"

# the request, as soon as it is there; 408 after 15 seconds
# {"uuid":"64a1fcfb-…","type":"http-dump","payload":{"request":{
#   "method":"POST","uri":"webhooks/orders",
#   "body":"{\\"event\\":\\"order.paid\\",\\"order\\":\\"NW-20418\\"}",…`,
}]
</script>

<template>
  <div class="in-code">
    <div>
      <h3>Your app sends a webhook</h3>
      <CodeTabs :tabs="SEND" label="Ways to send" />
      <p>Every method and every path works. Buggregator keeps the request and answers 200.</p>
    </div>
    <div>
      <h3>Your test waits for it</h3>
      <CodeTabs :tabs="WAIT" label="Wait for a request" />
    </div>
  </div>
</template>

<style scoped>
.in-code {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 28px;
}

.in-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.in-code p {
  margin-top: 16px;
  font-size: 14.5px;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
