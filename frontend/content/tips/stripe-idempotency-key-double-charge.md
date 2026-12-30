---
slug: stripe-idempotency-key-double-charge
title: "Stripe idempotency key: catch a double charge locally"
description: "A slow Stripe answer, a retry and a new idempotency key: the customer can pay twice. Let Claude Code mock Stripe, find the fault and fix it."
query: stripe idempotency key
video: stripe-mock-claude-code
feature: Mock server
feature_page: /features/mock-server
docs: https://docs.buggregator.dev/config/mock-services.html
requires: "v2.24.0"
related: [mock-a-third-party-api, mcp-agent-builds-mock-api, stripe-no-signatures-found-localhost, claude-code-steps-through-php]
published: 2026-12-30
checked: { date: 2026-12-30, version: v2.24.0 }
---
Can a customer pay twice because Stripe answers too slowly? Yes, if your code makes a new `Idempotency-Key` for each try: for Stripe, two keys are two payments. Make the key once per payment, before the retry. To see what your code does, let Claude Code mock Stripe in Buggregator with an answer that comes after your timeout, then compare the keys of the two requests.

## Steps

### 1. Point your app at the mock
Start Buggregator and change the address of the Stripe client. The key can be any text. If your app runs in the same Docker Compose project, use the service name, for example `http://buggregator:8000/mock`.

```bash
docker run --pull always -p 127.0.0.1:8000:8000 ghcr.io/buggregator/server:latest
```

```php
$stripe = new \Stripe\StripeClient([
    'api_key'  => 'not-a-real-key',
    'api_base' => 'http://127.0.0.1:8000/mock',
]);
```

### 2. Connect Claude Code
Run this in the folder of your app, then start a new session.

```bash
claude mcp add --transport http buggregator http://localhost:8000/mcp
```

### 3. Ask for three payments
This is the whole request from the video:

```text
Mock Stripe in Buggregator for this shop: a paid order, a declined card,
and a slow answer. Then pay an order each way and look in Buggregator at
what we sent to Stripe. If our code has a fault, fix it and run it again.
```

The agent writes one mock per card, and the field `payment_method` picks the answer. The slow answer must take longer than the timeout of your Stripe client. The shop in the video waits 3 seconds and the mock takes 5. A mock can wait up to 30 seconds, so set a shorter timeout if yours is longer.

### 4. Compare the two keys
Open **Mock server**, then **Requests**. The slow order is there twice. Open both requests and look at `Idempotency-Key` under **Headers**. In the video, order 1044 went out with two keys:

```text
order-1044-6b33d2fd4b990
order-1044-6b33d3004c7b4
```

### 5. Make the key once per payment
The fault was a key made inside each try. Make it before the loop and give it to every try:

```php
$idempotencyKey = uniqid("order-{$order->id}-", true);

for ($attempt = 1; $attempt <= self::ATTEMPTS; $attempt++) {
    try {
        return $this->charge($order, $card, $idempotencyKey);
    } catch (ApiConnectionException) {
        // No answer in time, try again with the same key.
    }
}
```

Pay again: the slow order still goes out twice, now with one key. A second click on **Pay** still makes a new key. To cover that too, save the key with the order.

## Make the slow answer without an agent
Add the rule yourself, then pay with the card `pm_card_slow`:

```bash
curl -X POST http://127.0.0.1:8000/api/mocks \
  -H 'Content-Type: application/json' \
  -d '{"name": "Stripe: slow answer", "method": "POST", "path": "/v1/payment_intents",
       "conditions": [{"in": "form", "name": "payment_method", "op": "equals", "value": "pm_card_slow"}],
       "delay_ms": 5000, "body": "{\"id\": \"pi_slow\", \"object\": \"payment_intent\", \"status\": \"succeeded\"}"}'
```

## Why it works
You cannot ask the real Stripe to be slow. The mock server answers in its place and keeps every request, with its headers and body, also when your app has stopped waiting for the answer. So you see both tries, not only the error.
