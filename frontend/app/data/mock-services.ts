// The services the mock server knows by name (docs, config/mock-services), for
// /features/mock-server (#14573). Names and numbers of methods are those of
// server 2.24.0: tests/fixtures/mock-services-2.24.0.json.

export type MockService = {
  name: string
  /** How many methods one press takes, and what they are about. */
  methods: number
  about: string
  /** The part of the address after /mock. */
  base?: string
}

export const MOCK_SERVICES: MockService[] = [
  { name: 'Stripe', methods: 11, about: 'customers, payments, checkout, refunds, subscriptions' },
  { name: 'OpenAI', methods: 6, about: 'chat, responses, embeddings, models, images, moderations', base: '/v1' },
  { name: 'PayPal Orders', methods: 4, about: 'create, read, authorize, capture' },
  { name: 'PayPal Payments', methods: 5, about: 'authorizations, captures, refunds' },
  { name: 'Twilio', methods: 4, about: 'send and read messages and calls' },
  { name: 'SendGrid', methods: 1, about: 'send a mail' },
  { name: 'Resend', methods: 3, about: 'send a mail or a batch, read a mail' },
  { name: 'GitHub', methods: 8, about: 'user, repositories, issues, pull requests' },
  { name: 'Adyen Checkout', methods: 4, about: 'payment methods, sessions, payments', base: '/v71' },
  { name: 'Discord', methods: 4, about: 'user, channel messages, webhooks', base: '/api/v10' },
]

/** «11 methods: customers, payments, …». */
export const serviceNote = ({ methods, about }: MockService) => `${methods} ${methods === 1 ? 'method' : 'methods'}: ${about}`

/** What the app gets as the address of the service. */
export const serviceAddress = ({ base = '' }: MockService) => `http://127.0.0.1:8000/mock${base}`

export const STRIPE_CLIENT = `// Stripe in PHP: another address, any text as the key
$stripe = new \\Stripe\\StripeClient([
    'api_key' => 'sk_test_123',
    'api_base' => 'http://127.0.0.1:8000/mock',
]);`

export const IMPORT_METHODS = `# or on the page: press Stripe, then Methods
$ curl -s http://127.0.0.1:8000/api/mocks/import/openapi \\
  -H 'Content-Type: application/json' \\
  -d '{"service": "stripe",
       "operations": ["POST /v1/customers", "POST /v1/refunds"]}'

# {"group": "openapi:Stripe", "rules": [2 rules], "skipped": []}`
