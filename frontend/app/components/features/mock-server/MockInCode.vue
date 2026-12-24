<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// The app gets another address; the rules live in a file or come from a
// script. The YAML, the curl and the answer were run on 2.23.0 (#12111).
const APP: CodeTab[] = [
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'php',
    code: `// the address comes from the config, the code stays as it is
$response = Http::withToken($token)
    ->post(config('services.payments.url').'/payments', [
        'order' => 'NW-20418',
        'amount' => 84.50,
        'card' => ['token' => $card->token],
    ]);

if ($response->status() === 402) {
    return back()->withErrors('Your card was declined.');
}`,
  },
  {
    id: 'env',
    label: '.env',
    lang: 'env',
    code: `# .env of your dev environment
PAYMENTS_URL=http://127.0.0.1:8000/mock`,
  },
]

const RULES: CodeTab[] = [
  {
    id: 'yaml',
    label: 'buggregator.yaml',
    lang: 'config',
    code: `# buggregator.yaml: the same answers for the team and for CI
mocks:
  - name: payment ok
    method: POST
    path: /payments
    conditions:
      - { in: body, name: card.token, op: equals, value: tok_ok }
      - { in: header, name: Authorization, op: exists }
    headers: { Content-Type: application/json }
    body: '{"status": "paid"}'

  - name: card declined
    method: POST
    path: /payments
    status: 402
    headers: { Content-Type: application/json }
    body: '{"error": "card_declined"}'`,
  },
  {
    id: 'ci',
    label: 'In CI',
    lang: 'sh',
    code: `# all rules from your OpenAPI file, in one step of the CI job
curl -s http://127.0.0.1:8000/api/mocks/import/openapi \\
  -H 'Content-Type: application/json' \\
  -d "$(jq -n --rawfile spec delivery.yaml '{spec: $spec}')"

# your tests run here

# how often was the payment API called?
curl -s 'http://127.0.0.1:8000/api/mocks/requests?limit=500' \\
  | jq '[.data[] | select(.payload.mock.rule_name == "payment ok")] | length'
# 1`,
  },
]

const RESPONSE = `HTTP/1.1 402 Payment Required
Content-Security-Policy: sandbox
Content-Type: application/json
X-Content-Type-Options: nosniff
Content-Length: 26

{"error": "card_declined"}`
</script>

<template>
  <div class="mock-code">
    <div>
      <h3>Your app</h3>
      <CodeTabs :tabs="APP" label="Your app" />
      <h3 class="mock-code__second">What it gets</h3>
      <div class="mock-code__response"><CodeSample :code="RESPONSE" lang="env" /></div>
    </div>
    <div>
      <h3>The rules</h3>
      <CodeTabs :tabs="RULES" label="The rules" />
    </div>
  </div>
</template>

<style scoped>
.mock-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  align-items: start;
}

.mock-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.mock-code .mock-code__second {
  margin-top: 26px;
}

.mock-code__response {
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

@media (max-width: 899px) {
  .mock-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
