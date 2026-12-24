<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// The app behind the proxy, the answer it gets, and three ways to make the
// rule. The samples were run on 2.23.0 (#12111); the MCP tab names its tools.
const APPS: CodeTab[] = [
  {
    id: 'any',
    label: 'Any app',
    lang: 'sh',
    code: `# Most HTTP clients read these variables. The code stays as it is
$ export HTTPS_PROXY=http://127.0.0.1:8080
$ export SSL_CERT_FILE=$PWD/buggregator-proxy-ca.crt

$ ./checkout`,
  },
  {
    id: 'php',
    label: 'PHP',
    lang: 'ini',
    code: `; php.ini of your dev machine
curl.cainfo = /path/buggregator-proxy-ca.crt

# Guzzle takes the proxy from the environment
$ HTTPS_PROXY=http://127.0.0.1:8080 php checkout.php`,
  },
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'php',
    code: `// AppServiceProvider::boot(), every Http:: call of the app
if ($this->app->isLocal()) {
    Http::globalOptions([
        'proxy'  => 'http://127.0.0.1:8080',
        'verify' => base_path('buggregator-proxy-ca.crt'),
    ]);
}`,
  },
  {
    id: 'node',
    label: 'Node.js',
    lang: 'sh',
    code: `# Node.js 24 and newer: fetch reads the proxy variables
$ export NODE_USE_ENV_PROXY=1
$ export HTTPS_PROXY=http://127.0.0.1:8080
$ export NODE_EXTRA_CA_CERTS=$PWD/buggregator-proxy-ca.crt

$ node checkout.js`,
  },
  {
    id: 'python',
    label: 'Python',
    lang: 'sh',
    code: `# requests
$ export HTTPS_PROXY=http://127.0.0.1:8080
$ export REQUESTS_CA_BUNDLE=$PWD/buggregator-proxy-ca.crt

$ python checkout.py`,
  },
]

const ANSWER: CodeTab[] = [{
  id: 'answer',
  label: 'Answer',
  lang: 'sh',
  code: `$ curl -i --cacert buggregator-proxy-ca.crt \\
  -x http://127.0.0.1:8080 \\
  -X POST https://api.payments.example/v1/charges

HTTP/1.1 429 Too Many Requests
Content-Length: 30
Content-Type: application/json
Date: Thu, 24 Dec 2026 10:26:35 GMT
Retry-After: 2

{"error": "Too many requests"}`,
}]

const RULE: CodeTab[] = [
  {
    id: 'yaml',
    label: 'buggregator.yaml',
    lang: 'config',
    code: `# buggregator.yaml: the same faults for the whole team and CI
proxy_rules:
  - name: Payments are busy
    host: api.payments.example
    method: POST
    path: /v1/charges
    status: 429
    headers: { Retry-After: "2", Content-Type: application/json }
    body: '{"error": "Too many requests"}'

  - name: Delivery is slow
    host: "*.delivery.example"
    action: pass      # the real API answers, later
    delay: 3s
    probability: 20   # in 20 % of the calls`,
  },
  {
    id: 'test',
    label: 'In a test',
    lang: 'sh',
    code: `# 1. The payment API is busy
ID=$(curl -s http://127.0.0.1:8000/api/proxy/rules \\
  -H 'Content-Type: application/json' -d '{
    "host": "api.payments.example", "status": 429,
    "headers": {"Retry-After": "2"}
  }' | jq -r .id)

# 2. Your checkout test runs here

# 3. The API works again
curl -s -X DELETE http://127.0.0.1:8000/api/proxy/rules/$ID`,
  },
  {
    id: 'mcp',
    label: 'MCP',
    lang: 'sh',
    code: `# Your AI assistant has the same rules as MCP tools
proxy_rules_list
proxy_rule_create
proxy_rule_update
proxy_rule_delete

# So you can ask for it in words:
Make the payment API answer 429, run the checkout test,
tell me what the customer sees, then delete the rule.`,
  },
]
</script>

<template>
  <div class="proxy-code">
    <div>
      <h3>Your app goes through the proxy</h3>
      <CodeTabs :tabs="APPS" label="Languages" />
      <h3 class="proxy-code__next">What it gets from the rule</h3>
      <CodeTabs :tabs="ANSWER" label="Answer" />
    </div>
    <div>
      <h3>The rule</h3>
      <CodeTabs :tabs="RULE" label="Ways to make a rule" />
      <p class="proxy-code__note">The first rule that matches acts. A rule can also look at the method, a header or a field of the JSON body. Calls that match no rule go to the real API.</p>
    </div>
  </div>
</template>

<style scoped>
.proxy-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  align-items: start;
}

.proxy-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.proxy-code .proxy-code__next {
  margin-top: 26px;
}

.proxy-code__note {
  margin-top: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .proxy-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
