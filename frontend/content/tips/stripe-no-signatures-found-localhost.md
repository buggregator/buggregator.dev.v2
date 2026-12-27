---
slug: stripe-no-signatures-found-localhost
title: "Stripe webhook: no signatures found, fixed on localhost"
description: "Catch a Stripe webhook once in Buggregator, replay it locally to fix Express raw-body signature checks and duplicate deliveries without paying again."
query: stripe no signatures found matching the expected signature
video: stripe-webhooks
feature: HTTP
feature_page: /features/http-dumps
docs: https://docs.buggregator.dev/config/http-dumps.html
requires: "v2.23.0"
related: [stripe-cli-forward-to-buggregator, replay-a-captured-request, webhook-payload-before-the-handler, test-webhooks-your-app-sends]
published: 2026-12-27
checked: { date: 2026-12-27, version: v2.23.0 }
---
`No signatures found matching the expected signature for payload` happens when your framework parses JSON before Stripe checks the `Stripe-Signature` header: turning parsed JSON back into text drops spaces and line breaks (537 bytes instead of 723 in the video), and the signature checks exact bytes. Give the webhook route the raw request body before `express.json()`, and forward test events to Buggregator once with the `X-Buggregator-Event: http-dump` header so you can click **Replay** until your handler answers `200` without making another payment.

## Fix the raw body and duplicate deliveries
In Express, register the webhook route above `app.use(express.json())` with `express.raw()` (`shop/server.js`):

```js
app.post('/webhooks/stripe', express.raw({ type: 'application/json' }), webhook);
```

Then pass `req.body` directly to Stripe's signature check (`shop/webhook.js`). The same rule holds in other languages: pass the raw body, such as `file_get_contents('php://input')` in PHP or `request.get_data()` in Flask.

```js
const body = req.body;
```

Restart the app and click **Send again** in the UI: the handler returns `200` and marks the order paid. Click **Send again** once more to test duplicate deliveries, because Stripe can send the same event more than once. Without a guard, one paid order ships two parcels. Track handled `event.id` values after the signature check (`shop/webhook.js`; the example uses a `Set` in memory, while a real app stores them in the database in the same transaction as the order):

```js
const seen = new Set();

// Inside the handler, after verifying the signature:
if (seen.has(event.id)) {
  return res.json({ received: true, duplicate: true });
}
seen.add(event.id);
```

## Run the example or forward from Stripe CLI
The [`stripe-webhooks` example](https://github.com/buggregator/examples/tree/master/stripe-webhooks) runs the shop and both bugs in Docker (ports `3000` and `8000` available), with `send-event.js` signing a `checkout.session.completed` event using Stripe's library so no Stripe account is needed:

```bash
git clone https://github.com/buggregator/examples.git
cd examples/stripe-webhooks
docker compose up -d --build
docker compose exec shop node send-event.js
```

Open `http://localhost:8000/http-dump`, click **Replay**, enter `http://shop:3000/webhooks/stripe`, and click **Send request** (if your app runs outside Docker, use `host.docker.internal` instead of `localhost`; on plain Linux, add `extra_hosts: ["host.docker.internal:host-gateway"]` to `buggregator`).

With your own Stripe account, forward events from the Stripe CLI and put the printed signing secret into `STRIPE_WEBHOOK_SECRET` in `compose.yaml` (the example shop expects `client_reference_id` set to `NW-1042`):

```bash
stripe listen \
  --events checkout.session.completed \
  --forward-to localhost:8000/webhooks/stripe \
  --headers "X-Buggregator-Event: http-dump"
```

Stripe's library accepts a signature for five minutes; after that, replaying fails with `Timestamp outside the tolerance zone`. Run `send-event.js` again or request a fresh delivery with `stripe events resend <event id>` without another payment. A replay is a real HTTP request, so double-check the target URL before sending to a live server. See the [HTTP dumps overview](/features/http-dumps), the [HTTP dumps docs](https://docs.buggregator.dev/config/http-dumps.html), or [watch the walkthrough on YouTube](https://youtu.be/E8IstIJPx6M).
