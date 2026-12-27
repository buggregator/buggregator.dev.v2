---
slug: test-declined-card-slow-payment-api
title: How to test declined cards and slow payment APIs locally
description: "Make a payment API answer 200, 401, 402 or late on demand, and watch your queued job retry a declined card."
feature_page: /features/mock-server
checked:
  date: 2026-12-27
  version: 2.23.0
related:
  - mock-a-third-party-api
  - mock-api-from-openapi-spec
  - mcp-agent-builds-mock-api
---

Change the API base URL in your app, then give one path three rules for the responses you need to test.

On 26 November 2026 a developer, wikando-ck on GitHub, opened an issue on the mock server I build. The question was short: could a mock rule look at the request's headers and body? Their example was a payment endpoint that answers 200 for one test token and 402 for another; matching the `Authorization` header, they added, could also help test valid and invalid credentials.

They were right that it could not. A rule matched on method, path and project only. A response template could read the request, but it ran after the rule was picked, so it could not change the status. The next day the feature shipped.

## Why this is hard

Most of us test a payment integration by mocking the HTTP client in a unit test. That tests one function. It does not test the queue job that retries the charge, the email that tells the customer, or the log line you will need when it fails at night. And the real API will not decline a card or time out when you ask it to. Its sandbox helps with test cards, but you still cannot make it slow on demand.

## The idea: mock at the network edge

Point the whole app at a fake API that answers the way the real one does in its worst moments. Then run the app as usual: the controller, the job, the retry, the email. Only the address of the API changes.

## Step 1: start the server and point the app at it

I use Buggregator for this. I build it; it is free and open source and runs on your machine. It has a [mock API](/features/mock-server) under `/mock/`.

```bash
docker run --pull always -p 127.0.0.1:8000:8000 ghcr.io/buggregator/server:latest
```

```dotenv
PAYMENT_API_URL=http://127.0.0.1:8000/mock
```

`PAYMENT_API_URL` is your app's own setting; the name depends on your code. To fake one call and forward other requests to the real API, add a matching `proxy_to` rule in `buggregator.yaml` after the specific mock rules.

## Step 2: one endpoint, three answers

Rules go into the server's config file, its UI or its REST API. Keep shared ones in the file, so every developer and every CI run gets the same answers. In Docker, save them as `buggregator.yaml` and add `-v ./buggregator.yaml:/buggregator.yaml` to the `docker run` above. A rule can now check headers and JSON body fields:

```yaml
mocks:
  - { name: no token, method: POST, path: /payments, status: 401,
      conditions: [{ in: header, name: authorization, op: not_exists }],
      body: '{"error": "unauthorized"}' }
  - { name: payment ok, method: POST, path: /payments, status: 200,
      conditions: [{ in: body, name: card.token, op: equals, value: tok_ok }],
      body: '{"status": "paid"}' }
  - { name: payment declined, method: POST, path: /payments, status: 402,
      body: '{"error": "card_declined"}' }
```

Now `tok_ok` gets 200, any other card gets 402, and a request without a token gets 401. Add `delay: 15s` to a rule and you also see what your app does when the API is slow.

![The rule page for "payment ok": the Conditions block "Body field card.token equals tok_ok", answering 200 {"status": "paid"}.](/img/cases/pay-01-conditions.webp "1440x900 780x1560")

## Step 3: see what your app actually sent

Every call to the mock API is saved with the request your app sent and the response it got back. For the declined card you see the method, the headers and the JSON body your app built, `{"card": {"token": "tok_bad"}}`, next to the 402 it received. That is often where the bug is: a field your code renamed, a header it forgot. When no rule answers, the request is still saved, and its page lists the rules whose path fits but that missed by one thing, and which one: method, project, a disabled rule, or the first condition that failed.

![A PUT /payments request that matched no rule: two POST /payments rules listed as close misses because the method differs, with a "Create rule" button.](/img/cases/pay-02-no-match.webp "1440x860 780x1560")

Then I put the call into a Laravel queue job with three tries, a 5-second backoff, a 10-second HTTP timeout and `->throw()` on the response, and sent it to both bad answers:

- **402:** the job tried to charge the declined card three times in 13 seconds, and got the same 402 each time.
- **`delay: 15s`:** each attempt gave up after 10 seconds with `cURL error 28: Operation timed out`. The mock API got three charge requests for one payment. A real API may have finished the first one, so send an idempotency key if yours supports it.

The fix for the first is to stop on 402 instead of throwing: `if ($response->status() === 402) { $this->fail('Card declined'); return; }`. With it, the API got one request.

![The ChargePayment job on the Queues tab: three attempts, all failed with "HTTP request returned status code 402", about six seconds apart.](/img/cases/pay-03-retries-402.webp "1440x900 470x550")

## Step 4: let your AI agent write the rules

An AI agent such as Claude Code can write these rules for you through the server's MCP server. In Docker, add `-p 127.0.0.1:8001:8001 -e MCP_ENABLED=true -e MCP_TRANSPORT=http` to the `docker run` above, then `claude mcp add --transport http mocks http://localhost:8001/mcp`.

I gave Claude Code the three answers in one sentence: 401 without an `Authorization` header, 200 when `card.token` is `tok_ok`, 402 for the rest, catch-all last, then preview each rule. It made these calls:

```text
mock_rules_list
mock_rule_create   401, header Authorization not_exists
mock_rule_create   200, body card.token equals tok_ok
mock_rule_create   402, no conditions
mock_rule_preview  ×3, one matching request for each rule
mock_rules_list
```

Real requests to `/mock/payments` then got 401, 200 and 402. Creating rules is a write, so the server must not run in read-only mode. With `MCP_READ_ONLY=true` the agent said "The three rules were not created", that the server "may be running in read-only mode", and only previewed the drafts.

## What surprised me

Order decides more than I expected. The rules are checked top to bottom, and the first one that matches answers. When a condition fails, the next rule is tried. So the general "payment declined" rule has to be last: put it first, and it answers every request, including the good card.

## Limits

Conditions compare exact values: no patterns, no form fields, JSON bodies only, up to 20 conditions per rule. The mock API answers each request by its rules; it does not play scenarios like "first call 500, second call 200", and it does not record and replay a real API.

## Try it in your app

Write the 402 rule before you write the retry code, and watch what your app does with it. The rule format is in the [mock server docs](https://docs.buggregator.dev/config/mock-server.html#request-conditions).
