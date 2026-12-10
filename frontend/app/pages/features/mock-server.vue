<script setup lang="ts">
import FeatureTips from '~/components/tips/FeatureTips.vue'
import FeatureHero from '~/components/features/FeatureHero.vue'
import FeatureSetup from '~/components/features/FeatureSetup.vue'
import FeatureScreenshot from '~/components/features/FeatureScreenshot.vue'
import FeatureHighlights from '~/components/features/FeatureHighlights.vue'
import FeatureWorksWithSection from '~/components/features/FeatureWorksWithSection.vue'
import FeatureCTA from '~/components/features/FeatureCTA.vue'
import FeatureRelatedLink from '~/components/features/FeatureRelatedLink.vue'
import MockServerTab from '~/components/showcase/tabs/MockServerTab.vue'

definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useSeoMeta({
  title: 'Mock Server — Fake API Responses for Local Development — Buggregator',
  description: 'Fake any API in a minute: method and path in, status, headers, body and delay out. Match on headers and JSON body fields too. Every call is captured, with the rule that answered. Rules in the UI, the REST API or buggregator.yaml for CI. Free and open source.',
  ogTitle: 'Mock Server — Fake API Responses — Buggregator',
  ogDescription: 'Fake the API you are waiting for. Status, headers, body and delay per rule. Every call captured.',
  ogImage: 'https://buggregator.dev/buggregator.png',
  ogType: 'article',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Mock Server — Fake API Responses — Buggregator',
  twitterDescription: 'Fake the API you are waiting for. Status, headers, body and delay per rule. Every call captured.',
})

const accentColor = '#0ea5e9'
const TEMPLATE_DOCS = 'https://docs.buggregator.dev/config/mock-templates.html'
const CONDITIONS_DOCS = 'https://docs.buggregator.dev/config/mock-server.html#request-conditions'

// One endpoint, three answers: rules with conditions go above the general rule.
const conditionsYaml = `mocks:
  - name: no valid key
    method: POST
    path: /payments
    conditions:
      - { in: header, name: authorization, op: not_equals, value: 'Bearer sk_test_123' }
    status: 401
    body: '{"error": "unauthorized"}'
  - name: payment ok
    method: POST
    path: /payments
    conditions:
      - { in: body, name: card.token, op: equals, value: tok_ok }
    status: 200
    body: '{"status": "paid"}'
  - name: card declined
    method: POST
    path: /payments
    status: 402
    body: '{"error": "card_declined"}'`

const steps = [
  {
    title: 'Start Buggregator',
    description: `Requires Buggregator v2.6.0 or later; the template editor and OpenAPI import in the UI need v2.7.0, request conditions need v2.16.0. The mock server answers on the UI port, 8000. Nothing to turn on. One file, about ${BINARY_SIZE_MB} MB, installed with one command. Prefer containers? Use the Docker tab.`,
    tabs: [
      {
        id: 'binary',
        label: 'Binary',
        binary: true,
      },
      {
        id: 'docker',
        label: 'Docker',
        code: '$ docker run -p 127.0.0.1:8000:8000 ghcr.io/buggregator/server:{imageTag}',
      },
      {
        id: 'compose',
        label: 'Docker Compose',
        code: `services:
  buggregator:
    image: ghcr.io/buggregator/server:{imageTag}
    ports:
      - 127.0.0.1:8000:8000`,
      },
    ],
  },
  {
    title: 'Add a rule',
    description: 'Open Mock server in the sidebar and add a rule, or define it in code. Rules are checked in order; the first enabled rule that matches answers. Paths: exact paths, {id} for one segment, * for the rest: /users/me, /users/{id}, /files/*.',
    tabs: [
      {
        id: 'yaml',
        label: 'buggregator.yaml',
        shortLabel: 'YAML',
        code: `mocks:
  - name: user
    method: GET
    path: /users/{id}
    status: 200
    headers: { Content-Type: application/json }
    body: '{"id": 1, "name": "Jane"}'
    delay: 150ms`,
      },
      {
        id: 'template',
        label: 'Template',
        code: `mocks:
  - method: GET
    path: /users/{id}
    template: true
    headers:
      Content-Type: application/json
    body: |
      {"id": {{ path "id" }},
       "name": "{{ fake "name" }}"}`,
        note: 'GET /mock/users/42 → {"id": 42, "name": "Lavina Kuhn"} — the name is fake data, new on every call unless you set a seed.',
        link: { href: TEMPLATE_DOCS, label: 'Template reference' },
      },
      {
        id: 'api',
        label: 'REST API',
        code: `$ curl -X POST http://127.0.0.1:8000/api/mocks \\
  -H 'Content-Type: application/json' \\
  -d '{"method": "POST", "path": "/orders", "status": 201, "body": "{\\"id\\": 7}", "delay_ms": 200}'`,
      },
    ],
  },
  {
    title: 'Point your app at /mock',
    description: 'Replace the API\'s base URL with http://127.0.0.1:8000/mock (rule paths go without the /mock prefix; in Docker Compose use the service name). Each call appears on the Mock server page: what your app sent, and what the mock answered.',
    tabs: [
      {
        id: 'curl',
        label: 'curl',
        code: `$ curl http://127.0.0.1:8000/mock/users/42
{"id": 1, "name": "Jane"}`,
      },
      {
        id: 'env',
        label: '.env',
        code: `# Before
PAYMENTS_API_URL=https://api.payments.example.com
# After
PAYMENTS_API_URL=http://127.0.0.1:8000/mock`,
      },
      {
        id: 'compose-env',
        label: 'Docker Compose',
        code: 'PAYMENTS_API_URL=http://buggregator:8000/mock',
      },
    ],
  },
]

const highlights = [
  {
    icon: '\u{1F9EC}',
    title: 'Responses that follow the request',
    description: 'Turn on template for a rule, and its body and headers can use the request: the path {id}, query, headers, JSON body fields. Add fake names, emails and dates, loops and if/else. Body up to 1 MB. Write it in the rule form, with the helpers and fake data one click away, and run a preview before you save.',
    link: { href: TEMPLATE_DOCS, label: 'Template reference' },
  },
  {
    icon: '\u{1F500}',
    title: 'One endpoint, different answers',
    description: 'Since v2.16.0 a rule can require request headers and JSON body fields: card.token, items.*.sku. Check that a value equals, does not equal, is present or is missing. All conditions must hold, or the next rule is tried. Rules without conditions work as before.',
    link: { href: CONDITIONS_DOCS, label: 'Request conditions' },
  },
  {
    icon: '\u{1F4A5}',
    title: 'Errors on demand',
    description: 'Answer 500 or 429 and see how your app handles a failing API.',
  },
  {
    icon: '\u{23F1}️',
    title: 'Slow responses',
    description: 'Add up to 30 seconds of delay to test timeouts, retries and loading states.',
  },
  {
    icon: '\u{1F9ED}',
    title: 'Start from your OpenAPI spec',
    description: 'Paste a spec, load a file or give a URL: one rule per operation, with bodies from the spec\'s examples or fake data from its schemas. Import again and the group\'s rules are replaced.',
  },
  {
    icon: '\u{1F50D}',
    title: 'Why didn\'t it match?',
    description: 'An unmatched call gets 404 and is still captured, with the rules that almost matched and why: method, project, disabled, or the condition that missed. Start a rule from that request in one click — method and path prefilled.',
  },
  {
    icon: '\u{1F517}',
    title: 'Mock a few calls, forward the rest',
    description: 'Since v2.20.0 a rule in buggregator.yaml can have proxy_to: the mock server sends the request to the real API and passes its answer back. Mock the calls you need, put a catch-all with proxy_to last in the same file. Every forwarded call is captured with its answer. MOCKS_PROXY_TO=public or off limits where it may go.',
    link: { href: 'https://docs.buggregator.dev/config/mock-server.html#forward-to-the-real-api', label: 'Forward to the real API' },
  },
  {
    icon: '\u{1F501}',
    title: 'Same answers in CI',
    description: 'Put rules in buggregator.yaml. Every test run and every teammate gets the same responses.',
  },
]

const worksWithItems = [
  { name: 'PHP', detail: '— Guzzle, Laravel HTTP, Symfony HttpClient' },
  { name: 'JavaScript', detail: '— fetch, axios; build the frontend before the backend is ready' },
  { name: 'Browsers', detail: '— CORS preflight answered by default' },
  { name: 'Any language', detail: '— change the API\'s base URL' },
  { name: 'CI', detail: '— rules in buggregator.yaml' },
]
</script>

<template>
  <div>
    <FeatureHero
      title="Fake the API you're waiting for"
      subtitle="Mock Server"
      description="Your app calls an API that isn't ready yet, is slow, or costs money per call. Describe the answer once — method and path in, status, headers and body out — and point your app at Buggregator. Every call is captured, so you also see exactly what your app sent."
      :accent-color="accentColor"
    >
      <template #cta>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="#setup"
            class="inline-flex items-center gap-2 px-6 py-3 bg-accent-strong hover:bg-accent-strong-hover text-white font-sans font-medium text-sm rounded-xl transition-colors duration-150 no-underline"
          >
            Get started
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </a>
          <span class="font-mono text-xs text-on-dark-muted">Rules in the UI, the API, YAML or from an OpenAPI spec</span>
        </div>
      </template>
    </FeatureHero>

    <!-- Built screen (example data) -->
    <section class="pb-16 lg:pb-20 bg-section-dark">
      <div class="px-4 sm:px-6 lg:px-8">
        <FeatureScreenshot
          alt="Buggregator mock server screen: rules and incoming requests"
          caption="Rules on the left, in match order. Calls to /mock/ on the right, live. Example data."
        >
          <MockServerTab />
        </FeatureScreenshot>
      </div>
    </section>

    <!-- Highlights -->
    <FeatureHighlights
      title="Answers you control, calls you can see"
      subtitle="Build and test against any API without waiting for it, paying for it, or writing a stub server."
      :items="highlights"
      :accent-color="accentColor"
    />

    <!-- Use case: request conditions -->
    <section id="conditions" class="py-16 lg:py-20 bg-section-dark border-t border-landing-border-subtle" aria-labelledby="conditions-title">
      <div class="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 font-sans">
        <div class="text-center">
          <h2 id="conditions-title" class="text-section font-bold text-white mb-3">One payment endpoint, three answers: 200, 402, 401</h2>
          <p class="text-lg text-on-dark-secondary leading-relaxed">
            Your checkout calls POST /payments. You want to test the happy path, a declined card and a bad API key, without
            three different URLs. Give the rules conditions: 200 for one card token, 402 for any other card, 401 without the
            right Authorization header. Since v2.16.0.
          </p>
        </div>
        <div class="mt-8 rounded-xl border border-code-border bg-code-bg p-4 font-mono text-xs leading-relaxed overflow-x-auto">
          <pre class="text-code-text whitespace-pre">{{ conditionsYaml }}</pre>
        </div>
        <p class="mt-3 text-sm text-on-dark-secondary leading-relaxed">
          Rules are tried top to bottom, so put the rules with conditions above the general one. Header names ignore case. A
          missing field never equals. Set conditions in the rule editor, in buggregator.yaml (<code class="font-mono text-xs">mocks[].conditions</code>),
          over the REST API or MCP. When a rule misses only on a condition, the captured request names the rule and the first condition that failed.
          <a :href="CONDITIONS_DOCS" target="_blank" rel="noopener" class="text-accent hover:underline">Request conditions in the docs</a>.
        </p>
      </div>
      <div class="mt-10 px-4 sm:px-6 lg:px-8">
        <FeatureScreenshot
          src="/features/mock-server-conditions.png"
          alt="Buggregator mock server rule editor: rule payment ok for POST /payments with two conditions, body field card.token equals tok_ok and header Authorization equals Bearer sk_test_123; the rule list shows rules with +1 and +2 conditions tags"
          caption="The Conditions block in the rule editor: all must hold. In the list, a tag shows how many conditions a rule has."
        />
      </div>
    </section>

    <!-- Setup -->
    <section id="setup">
      <FeatureSetup :steps="steps" />
    </section>

    <!-- Works with -->
    <FeatureWorksWithSection
      title="Works with any HTTP client"
      description="It's plain HTTP. Anything that can call a URL can call a mock."
      :items="worksWithItems"
    />

    <FeatureTips label="the mock server" />

    <!-- CTA -->
    <FeatureCTA docs-url="https://docs.buggregator.dev/config/mock-server.html">
      <template #related>
        <FeatureRelatedLink to="/features/http-proxy" label="HTTP Proxy" color="#10b981" />
        <FeatureRelatedLink to="/features/xdebug" label="Xdebug Proxy" color="#f97316" />
        <FeatureRelatedLink to="/features/sentry" label="Sentry" color="#f43f5e" />
      </template>
    </FeatureCTA>
  </div>
</template>
