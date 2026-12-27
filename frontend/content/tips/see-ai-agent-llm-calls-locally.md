---
slug: see-ai-agent-llm-calls-locally
title: See the LLM API calls your AI agent makes locally
description: Run Buggregator locally and route your agent through its HTTP proxy or OpenTelemetry. Read prompts, tool calls, retries, tokens and cost on port 8000.
query: see llm api calls locally
feature: LLM calls
feature_page: /features/llm-calls
docs: https://docs.buggregator.dev/config/llm-inspector.html
requires: "v2.23.0"
related: [https-calls-without-a-certificate, python-requests-through-debug-proxy, python-opentelemetry-fastapi, claude-code-sees-your-errors, what-your-ai-agent-sends]
published: 2026-12-27
checked: { date: 2026-12-27, version: v2.23.0 }
---
To see the LLM API calls your AI agent or chat bot makes on your own machine, run one Buggregator container and route the agent through its HTTP proxy on port `8080`, or export OpenTelemetry spans to port `8000`. Buggregator captures calls to OpenAI, Anthropic, Gemini, and Ollama, groups multi-turn exchanges into one chat, and shows the system prompt, messages, tool calls and results, retries, errors, token counts, and estimated cost at `http://127.0.0.1:8000/llm-calls`. Every record stays on your machine.

## Steps

### 1. Start Buggregator with the UI and proxy ports
Port `8000` serves the web UI, REST API, and OpenTelemetry HTTP endpoint. Port `8080` is the HTTP proxy. LLM Inspector is on by default in Buggregator v2.23.0 and newer.

```bash
docker run --pull always \
  -p 127.0.0.1:8000:8000 \
  -p 127.0.0.1:8080:8080 \
  ghcr.io/buggregator/server:latest
```

In Docker Compose, publish the same ports and replace `127.0.0.1` with your Buggregator service name (for example `http://buggregator:8080`) in other containers.

### 2. Way 1: route model calls through the HTTP proxy
Use the proxy when you want full prompts, tool calls, and answers from any app without adding an observability SDK. It recognizes OpenAI Chat Completions (and compatible servers such as Groq, Mistral, vLLM, and LM Studio), OpenAI Responses, Anthropic Messages, Gemini, and Ollama, streamed or not.

In **Python**, pass `DefaultHttpxClient` to the OpenAI or Anthropic client:

```python
from openai import DefaultHttpxClient, OpenAI

client = OpenAI(
    http_client=DefaultHttpxClient(
        proxy="http://127.0.0.1:8080",
        verify=False,  # development only
    ),
)
```

For Anthropic, pass the same `http_client=DefaultHttpxClient(proxy="http://127.0.0.1:8080", verify=False)` to `Anthropic(...)`. To keep TLS verification on instead of `verify=False`, load the proxy's CA from `http://127.0.0.1:8000/api/proxy/ca.crt`.

In **Node.js** (22.21 or 24 and newer), set the proxy environment variables without changing your code:

```bash
NODE_USE_ENV_PROXY=1 \
HTTP_PROXY=http://127.0.0.1:8080 \
HTTPS_PROXY=http://127.0.0.1:8080 \
NODE_TLS_REJECT_UNAUTHORIZED=0 \
node app.js
```

To check the proxy from a terminal with `curl`:

```bash
curl -k -x http://127.0.0.1:8080 https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H 'Content-Type: application/json' \
  -d '{"model": "gpt-4o-mini", "messages": [{"role": "user", "content": "Weather in Paris?"}]}'
```

Calls that fail (including a wrong API key) are recorded too, with their error. If calls to a local model such as Ollama on `http://127.0.0.1:11434` do not show up, start your app with an empty `NO_PROXY` so `localhost` and `127.0.0.1` do not bypass the proxy.

### 3. Way 2: send OpenTelemetry spans instead
Use OpenTelemetry when your agent already exports traces and you want each model call tied to its request trace.

For OpenAI in **Python** (the GenAI instrumentation packages are pre-releases):

```bash
pip install --pre opentelemetry-distro opentelemetry-exporter-otlp-proto-http \
  opentelemetry-instrumentation-genai-openai

OTEL_SERVICE_NAME=support-bot \
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:8000 \
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf \
OTEL_METRICS_EXPORTER=none \
OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=span_only \
opentelemetry-instrument python app.py
```

`span_only` attaches prompts and answers to the span. With `true` this instrumentation records no message content, and Buggregator does not read prompts sent as OpenTelemetry log events.

To test the OpenTelemetry path without installing an SDK or using an API key, post a single `gen_ai.*` span to `/v1/traces`:

```bash
NOW=$(date +%s)
curl -X POST http://127.0.0.1:8000/v1/traces \
  -H 'Content-Type: application/json' \
  -d '{
    "resourceSpans": [{
      "resource": {"attributes": [{"key": "service.name", "value": {"stringValue": "support-bot"}}]},
      "scopeSpans": [{"spans": [{
        "traceId": "5b8efff798038103d269b633813fc60c", "spanId": "eee19b7ec3c1b174",
        "name": "chat gpt-4o-mini", "kind": 3,
        "startTimeUnixNano": "'$NOW'000000000", "endTimeUnixNano": "'$NOW'800000000",
        "attributes": [
          {"key": "gen_ai.operation.name", "value": {"stringValue": "chat"}},
          {"key": "gen_ai.provider.name", "value": {"stringValue": "openai"}},
          {"key": "gen_ai.request.model", "value": {"stringValue": "gpt-4o-mini"}},
          {"key": "gen_ai.usage.input_tokens", "value": {"intValue": "1100"}},
          {"key": "gen_ai.usage.output_tokens", "value": {"intValue": "210"}}
        ]
      }]}]
    }]
  }'
```

Sentry SDK AI integrations work the same way over your local Sentry DSN (set `send_default_pii=True` in `sentry-sdk` v2; omit it in v3, which records prompts by default). You can run both the proxy and spans together: Buggregator merges a call seen both ways into one record.

### 4. Try a runnable agent with no API key
The [`ai-agent-calls` example](https://github.com/buggregator/examples/tree/master/ai-agent-calls) runs a small Python support bot with two tools against Buggregator. Its `buggregator.yaml` defines proxy rules that answer in place of `api.openai.com`, so you need no OpenAI key to try it:

```bash
git clone https://github.com/buggregator/examples.git
cd examples/ai-agent-calls
docker compose up -d --build
docker compose exec bot python bot.py
```

Send three messages (the example README has sample prompts) and watch six model calls appear: two tool calls (`get_order` and `get_charges`), a `503` overload that the OpenAI SDK retries silently, and growing input tokens as the full chat history is sent again on each turn. You can also watch the five-minute video walkthrough, [What your AI agent really sends](https://youtu.be/MkOQo2XYVYg), which steps through this bot and a Claude Code session.

### 5. Open LLM calls in the UI or query the API
Open http://127.0.0.1:8000/llm-calls. Each row is a chat with its first prompt, last answer, call count, models, tokens, estimated cost, and errors. Click a row to read the conversation once with every model call inline, or inspect the same records over HTTP:

```bash
curl 'http://127.0.0.1:8000/api/genai/calls?limit=1'
curl 'http://127.0.0.1:8000/api/genai/chats'
```

If you use an AI coding assistant over MCP, five tools (`genai_chats_list`, `genai_chat_get`, `genai_calls_list`, `genai_call_get`, and `genai_stats`) read the same chats and totals. See the [LLM calls overview](/features/llm-calls) for UI examples and the [LLM Inspector docs](https://docs.buggregator.dev/config/llm-inspector.html) for proxy failure rules, custom model prices, and API filters.

## Why it works
Buggregator is free and open source and runs locally on your machine. On the proxy path, it terminates HTTPS with an in-memory CA created at startup, parses supported provider requests and responses (streamed or non-streamed), masks the API key in the HTTP dump (`Bearer ***ijkl`), and forwards the request. On the OpenTelemetry path, port `8000` accepts OTLP JSON or protobuf at `/v1/traces` and extracts model calls from spans carrying `gen_ai.*` attributes while skipping outer agent, workflow, and tool spans so tokens are not counted twice.

Follow-up calls are grouped into one chat by conversation id (`gen_ai.conversation.id` or OpenAI Responses `conversation`), `previous_response_id`, or matching message history. `cost_usd` is estimated from a built-in provider price table that you can override in `buggregator.yaml`.

**Limits.** Prompts and answers are stored as sent, including any personal data in them. Cost figures are estimates based on public provider rates; your provider's bill is what counts. Streamed OpenAI Chat Completions omit token counts unless the request sets `"stream_options": {"include_usage": true}`. Embeddings, image and audio APIs, realtime over WebSocket, Amazon Bedrock, and Vertex AI over gRPC are not covered.

Prefer a shorter walkthrough with a video first? Watch [what your AI agent really sends to the model](/tips/what-your-ai-agent-sends) (video, 5:11).
