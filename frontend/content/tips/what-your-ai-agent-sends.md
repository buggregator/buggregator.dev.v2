---
slug: what-your-ai-agent-sends
title: What your AI agent really sends to the model
description: "Three messages, six calls: see the messages, tool results, silent retry and tokens your AI agent sends to the model, call by call."
query: what does an ai agent send to the model
video: ai-agent-calls
feature: LLM calls
feature_page: /features/llm-calls
docs: https://docs.buggregator.dev/config/llm-inspector.html
requires: "v2.23.0"
related: [https-calls-without-a-certificate, python-requests-through-debug-proxy, python-opentelemetry-fastapi, claude-code-sees-your-errors, see-ai-agent-llm-calls-locally]
published: 2026-12-27
checked: { date: 2026-12-27, version: v2.23.0 }
---
Your AI agent sends the model much more than the last question: the system prompt, the whole chat so far, the results of its tools and the description of every tool go with each call. In the video, three messages from a customer become six calls, one fails with `503` and is sent again without a word, and a single "Thanks!" takes 391 tokens.

## What to check when an agent is wrong, slow or expensive
- What did the model know?
- What did the tools return?
- Which calls failed and were sent again?
- How fast do the input tokens grow?

## Run the bot from the video
To try the support bot from the video with no API key, run the [`ai-agent-calls` example](https://github.com/buggregator/examples/tree/master/ai-agent-calls) (proxy rules in `buggregator.yaml` answer in place of `api.openai.com`):

```bash
git clone https://github.com/buggregator/examples.git
cd examples/ai-agent-calls
docker compose up -d --build
docker compose exec bot python bot.py
```

To see the calls of your own app, follow [seeing your AI agent's LLM calls locally](/tips/see-ai-agent-llm-calls-locally).
