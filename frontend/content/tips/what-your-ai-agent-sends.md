---
slug: what-your-ai-agent-sends
title: What your AI agent really sends to the model
description: Route your AI agent through Buggregator's local HTTP proxy or OpenTelemetry to see prompts, tool calls, retries, tokens and cost on port 8000.
query: see llm api calls locally
video: ai-agent-calls
feature: LLM calls
feature_page: /features/llm-calls
docs: https://docs.buggregator.dev/config/llm-inspector.html
requires: "v2.23.0"
related: [https-calls-without-a-certificate, python-requests-through-debug-proxy, python-opentelemetry-fastapi, claude-code-sees-your-errors, see-ai-agent-llm-calls-locally]
published: 2026-12-27
checked: { date: 2026-12-27, version: v2.23.0 }
---
To see the LLM API calls your AI agent or chat bot makes on your own machine, run one Buggregator container and route the agent through its HTTP proxy on port `8080`, or export OpenTelemetry spans to port `8000`. Buggregator captures calls to OpenAI, Anthropic, Gemini, and Ollama and shows prompts, tool calls, retries, errors, tokens, and estimated cost at `http://127.0.0.1:8000/llm-calls`. Every record stays on your machine.

## Through the HTTP proxy
Start Buggregator with ports `8000` (UI, API, OTLP) and `8080` (HTTP proxy):

```bash
docker run --pull always \
  -p 127.0.0.1:8000:8000 \
  -p 127.0.0.1:8080:8080 \
  ghcr.io/buggregator/server:latest
```

In **Python**, pass `DefaultHttpxClient` to the OpenAI or Anthropic client (`verify=False` is for development only; to keep TLS checks on, load the proxy CA from `http://127.0.0.1:8000/api/proxy/ca.crt`):

```python
from openai import DefaultHttpxClient, OpenAI

client = OpenAI(
    http_client=DefaultHttpxClient(
        proxy="http://127.0.0.1:8080",
        verify=False,  # development only
    ),
)
```

In **Node.js** (22.21 or 24+), set the proxy variables without changing code:

```bash
NODE_USE_ENV_PROXY=1 \
HTTP_PROXY=http://127.0.0.1:8080 \
HTTPS_PROXY=http://127.0.0.1:8080 \
NODE_TLS_REJECT_UNAUTHORIZED=0 \
node app.js
```

For a local model such as Ollama (`http://127.0.0.1:11434`), start your app with an empty `NO_PROXY` so localhost calls do not bypass the proxy.

To try the support bot from the video with no API key, run the [`ai-agent-calls` example](https://github.com/buggregator/examples/tree/master/ai-agent-calls) (proxy rules in `buggregator.yaml` answer in place of `api.openai.com`):

```bash
git clone https://github.com/buggregator/examples.git
cd examples/ai-agent-calls
docker compose up -d --build
docker compose exec bot python bot.py
```

## With OpenTelemetry
If your agent already exports traces, send OTLP to port `8000` with message capture on spans (`span_only`; OTel log events are not read). For OpenAI in Python (pre-release GenAI instrumentation):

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

To verify port `8000` without an SDK or API key, post a `gen_ai.*` span to `POST http://127.0.0.1:8000/v1/traces` and check `GET http://127.0.0.1:8000/api/genai/calls`. A call seen through both the proxy and a span is merged into one record.

Buggregator is free and open source; prompts are stored as sent on your machine and API keys are masked in recognized calls. Embeddings, image and audio APIs, realtime WebSocket, Bedrock, and Vertex AI gRPC are not covered. See the [LLM calls overview](/features/llm-calls), the [LLM Inspector docs](https://docs.buggregator.dev/config/llm-inspector.html), or [watch the walkthrough on YouTube](https://youtu.be/MkOQo2XYVYg).

For full step-by-step proxy, OTel, and MCP setup instructions, see [seeing your AI agent's LLM calls locally](/tips/see-ai-agent-llm-calls-locally).
