---
slug: one-opentelemetry-trace-php-go
title: One OpenTelemetry trace across PHP and Go
description: "Connect PHP and Go OpenTelemetry traces in Buggregator: set Go's TraceContext propagator to link traceparent and spot slow SQL queries in the waterfall."
query: opentelemetry trace across php and go
video: opentelemetry-php-go
feature: OpenTelemetry
feature_page: /features/opentelemetry
docs: https://docs.buggregator.dev/config/opentelemetry.html#otel-sdk
requires: "v2.23.0"
related: [php-opentelemetry-traces, go-opentelemetry-traces, opentelemetry-first-trace-in-five-minutes, otel-collector-one-more-exporter]
published: 2026-12-27
checked: { date: 2026-12-27, version: v2.23.0 }
---
When a PHP app calls a Go service and one order splits into two OpenTelemetry traces, PHP is sending the `traceparent` header with the trace ID, but the Go SDK ignores it without any error or warning until you register a `TraceContext` propagator. Point both services at one local Buggregator container (OTLP over HTTP on port `4318` for PHP, OTLP over gRPC on port `4317` for Go), add `otel.SetTextMapPropagator(propagation.TraceContext{})` in Go, and inspect the combined `shop` to `stock` waterfall at `http://localhost:8000/traces`.

## Connect the trace and find the slow query
In the PHP shop (`shop/`), the `opentelemetry` extension, Composer packages (SDK, exporter, and packages for Slim and Guzzle; Laravel and Symfony have theirs too), and four `OTEL_*` variables trace requests over HTTP on port `4318` with no tracing lines in app code. In the Go stock service (`stock/`), `telemetry.go` and `main.go` wire the exporter, tracer provider, HTTP handler wrapper, and Postgres driver tracer over gRPC on port `4317`.

To link both services into one trace, import `"go.opentelemetry.io/otel/propagation"` and register the propagator in `stock/telemetry.go` right after `otel.SetTracerProvider(provider)`:

```go
otel.SetTextMapPropagator(propagation.TraceContext{})
```

Rebuild `stock` (`docker compose up -d --build stock`), place another order, and open `POST /orders` on the **Traces** page (sorted slowest first). In **Waterfall** and the **Flame graph**, PHP waits on Go while Go runs six sequential `SELECT` queries (~200 ms each). Clicking a span reveals the SQL: Postgres scans nearly five million rows in `movements` to keep about 2,500 on every item because there is no index. Adding the index cuts the order from over a second to a few milliseconds:

```bash
docker compose exec db psql -U stock -c "CREATE INDEX ON movements (sku, quantity)"
```

## Run the example
Clone the [`opentelemetry-php-go` example](https://github.com/buggregator/examples/tree/master/opentelemetry-php-go) (Docker, ports `8000` and `8080` available; the first start loads five million rows in about half a minute):

```bash
git clone https://github.com/buggregator/examples.git
cd examples/opentelemetry-php-go
docker compose up -d --build
```

Open `http://localhost:8080`, click **Place order**, and check `POST /orders` at `http://localhost:8000/traces`.

If no traces appear, check three things: inside Docker use the service name `buggregator` (not `localhost`); match port and protocol (`4317` with `grpc`, `4318` with `http/protobuf`, publishing `127.0.0.1:4317:4317` and `127.0.0.1:4318:4318` for apps outside Docker); and wait a moment because Go sends spans every five seconds by default.

This setup keeps traces in memory on your machine, so restarting the container clears them. For production, change `OTEL_EXPORTER_OTLP_ENDPOINT` to your own backend and keep the rest of the setup. See the [OpenTelemetry overview](/features/opentelemetry), the [OpenTelemetry docs](https://docs.buggregator.dev/config/opentelemetry.html#otel-sdk), or [watch the walkthrough on YouTube](https://youtu.be/SGn-y8eAHBE).
