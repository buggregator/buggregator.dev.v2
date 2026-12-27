---
slug: laravel-slow-checkout-n-plus-one
title: How to find an N+1 query behind a slow Laravel checkout
description: "Follow one slow Laravel request: the query that ran 12 times, the line it came from, and the queued job that failed to send the receipt."
feature_page: /features/request-timeline
checked:
  date: 2026-12-27
  version: 2.23.0
related:
  - sentry-traces-as-waterfall
  - laravel-queue-job-errors
  - laravel-mail-to-local-inbox
---

Count queries per request, not per query. Put the request’s queries, jobs and mail on one time scale.

In November 2026, while checking the setup steps for this article, I found a bug in my own code. Since 2023, the example Laravel app that ships with the debugging server I build had sent its logs to the wrong port: 9912 instead of 9913.

Nothing failed. No exception, no warning in the app. The logs went to a port that expects something else, and not one line showed up where it should. The only trace was a parse error in the server's own output, one per log line, which nobody reads. Nobody noticed, me included. It is fixed now.

That is the kind of bug I find hardest: nothing breaks, something never arrives. A receipt that never reaches the customer. A checkout that takes ten seconds in production and one on your laptop. So let me show how I chase that kind of bug in a Laravel app now, on a small demo shop with exactly that report: "Checkout took ten seconds, and I never got my receipt."

## Why this is hard

The usual tools each see one piece. `dd()` in the controller stops the request before the slow part runs. The query log shows a few hundred lines with no timing per page. The receipt job runs later, in a worker, so its exception scrolls past in another terminal, and the retry that worked a minute later hides the one that failed. The trouble is putting the pieces back in order.

## The idea: one request, one time scale

An N+1 is the same query once per item: the cost is in how many times it runs. So count queries per request, not per query. Follow the request, not the tools. Put its queries, cache calls, the job it queued and the mail that job sent on one timeline. Most Laravel apps can already send all of that: the Sentry SDK records traces and queue jobs, and Laravel's mailer speaks SMTP. You only need somewhere local to send it.

Laravel can also stop the loop itself on dev: `Model::preventLazyLoading(! app()->isProduction());` in `AppServiceProvider::boot()` throws an exception on the first lazy load. It catches a loop over a relation such as `$item->product`; a `Product::find()` in a loop, as in this demo, gets past it. The timeline shows both, with what they cost and what else the request did.

## Step 1: point the tools you already have at a local server

I use Buggregator for this. I build it; it is free and open source and runs on your machine. It has no SDK of its own, so you change only addresses in `.env`:

```dotenv
SENTRY_LARAVEL_DSN=http://sentry@127.0.0.1:8000/1
SENTRY_TRACES_SAMPLE_RATE=1.0
SENTRY_TRACE_SQL_ORIGIN_THRESHOLD_MS=0
SENTRY_TRACE_QUEUE_ENABLED=true

MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025
```

```bash
docker run --pull always -p 127.0.0.1:8000:8000 -p 127.0.0.1:1025:1025 ghcr.io/buggregator/server:latest
```

Restart the queue worker so it reads the new settings, and place the order again.

## Step 2: find the slow part

Open http://127.0.0.1:8000, then Traces, and click `/checkout`. The [request timeline](/features/request-timeline) puts its SQL, cache and jobs on one scale. Above it sits a hint: the same `select * from "products" where "products"."id" = ?` ran 12 times, once per cart item, with the file and line it came from. That is an N+1: one query per item instead of one for the whole cart. The hint shows up when a query repeats five times or more.

![The request timeline of /checkout (3.3 s) with an N+1 hint: 12 identical queries to the products table took 2.2 s, from app/Http/Controllers/CheckoutController.php line 26.](/img/cases/n1-01-timeline.webp "1440x810 470x406")

Loading the products with one `whereIn` query before the loop took the same request from 3.4 s to 1.2 s.

## Step 3: find out why the receipt never came

The Jobs lane on the same timeline shows the `SendReceipt` job the request queued. Open it on the [Queues tab](/features/queue-jobs): three attempts on one line. The first two failed with an SMTP connection error, `Connection refused` on port 1025, and the third went through: in the demo I opened the mail port late on purpose. Its mail is in the same feed, with the HTML at phone width and the raw source.

![The SendReceipt job, dispatched from /checkout: three attempts on one time scale, the first two failed with an SMTP connection error, the third succeeded.](/img/cases/n1-02-queue-job.webp "1440x900 470x550")

## Step 4: let your AI agent find it

Since version 2.17, Claude Code can do steps 2 and 3 itself through the server's MCP server. In Docker, add `-p 127.0.0.1:8001:8001 -e MCP_ENABLED=true -e MCP_TRANSPORT=http` to the `docker run` above, then `claude mcp add --transport http debug http://localhost:8001/mcp`.

I told Claude Code that `POST /checkout` is slow and the receipt never came, and asked it to find why, with the file, the line and the error. On version 2.23.0 it made nine calls to the server in 17 seconds:

```text
traces_list    {name: "checkout"}
queue_jobs     {}
smtp_list      {}
events_list    {limit: 50}
trace_get      {trace_id: "4b2269df…"}
queue_jobs     {id: "0d68242c…"}
sentry_event   {uuid: "07b90ffb…"}
sentry_event   {uuid: "5beb3f47…"}
event_get      {uuid: "10b1f13a…"}
```

From its answer:

> The slowness comes from a query inside a loop. The receipt failed twice because the mail server refused the connection, but the third try succeeded.
>
> Where: app/Http/Controllers/CheckoutController.php:26. The request took 3,342 ms. This line loads products one at a time, once for each of the 12 cart items (an N+1 query) […] Fix: load all the products before the loop with Product::whereIn('id', $ids)->get()->keyBy('id'). That should save about 2 seconds.
>
> Where: app/Jobs/SendReceipt.php:24 […] Connection could not be established with host "127.0.0.1:1025" […] (Connection refused)

It proposes the fix; you apply it. It only reads, so you can add `-e MCP_READ_ONLY=true`: then it cannot delete events or change mock rules.

## What surprised me

By default, the SDK records where a query came from only when it takes longer than 100 ms. In this demo the database sits behind an added 60 ms round trip, so each lookup takes about 185 ms and the line shows up anyway. I took the delay away and ran the same checkout again: the 12 queries took about 100 ms together, and the hint had no file and line. A real N+1 usually looks like that second run. That is why `SENTRY_TRACE_SQL_ORIGIN_THRESHOLD_MS=0` is in the `.env` above: keep it on dev. Even with the threshold at 0, queries from lazy-loaded relations such as `$post->user` often arrive without a file and line; in this demo they did.

## Limits

This is for development and staging. It is not production monitoring: no alert rules, no issue workflow, no long-term storage. A job on the `sync` driver runs inside the request: it shows in the timeline, not on the Queues tab. If you already use Telescope or Debugbar, keep them. Mailpit also uses port 1025: stop it, or publish this server's SMTP on another port (`-p 127.0.0.1:1026:1025`, `MAIL_PORT=1026`).

## Try it in your app

Next time a job fails without a word, look at its attempts before you read the logs. The request timeline setup is in the [docs](https://docs.buggregator.dev/config/request-timeline.html).
