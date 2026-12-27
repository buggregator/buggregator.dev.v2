---
slug: xdebug-could-not-connect-docker
title: "Xdebug in Docker: could not connect to debugging client"
description: 'Fix Xdebug "Could not connect to debugging client" in Docker Compose: why localhost:9003 fails and how to step through PHP in Buggregator with no IDE.'
query: xdebug could not connect to debugging client docker
video: xdebug-docker
feature: Xdebug
feature_page: /features/xdebug
docs: https://docs.buggregator.dev/config/xdebug.html#docker
requires: "v2.7.0"
related: [laravel-xdebug-in-docker, xdebug-in-the-browser-no-ide, xdebug-only-when-you-ask, claude-code-steps-through-php]
published: 2026-12-27
checked: { date: 2026-12-27, version: v2.23.0 }
---
`Could not connect to debugging client` means nobody answered at the address Xdebug tried. By default Xdebug dials `localhost:9003` from inside the PHP container, where `localhost` is that container itself rather than your machine. Run Buggregator in the same Docker Compose file with its Xdebug proxy listening on `0.0.0.0:9003`, set `xdebug.client_host = buggregator`, and step through PHP in the browser at `http://localhost:8000/xdebug` with no IDE and no `host.docker.internal` mapping.

## What to put in Compose and xdebug.ini
The official PHP image does not include Xdebug, so the setup uses three small files:

- **`Dockerfile`**: installs a pinned Xdebug version with `pecl`, turns it on with `docker-php-ext-enable`, and copies `xdebug.ini`.
- **`xdebug.ini`**: enables step debugging only when a request carries `XDEBUG_TRIGGER` and points Xdebug at the `buggregator` Compose service (no host-specific address, so the same file works for the whole team):

```ini
xdebug.mode = debug
xdebug.start_with_request = trigger
xdebug.client_host = buggregator
```

- **`compose.yaml`**: runs your PHP service next to the server with the Xdebug proxy enabled and bound to `0.0.0.0:9003` (`XDEBUG_PROXY_ADDR`). Without `0.0.0.0:9003`, the proxy listens on its own `localhost` inside the container, causing the same connection error from the other side.

Breakpoints use the path PHP sees inside the container (such as `/var/www/html/src/Stay.php:13`), not a folder on your host. Open the URL with `?XDEBUG_TRIGGER=1` and click **Step over** on the Xdebug page to watch variables and the call stack (in the booking example, a clock-forward weekend leaves Sunday with 23 hours, turning `255,600 / 86,400` into `2.958` and cutting three nights down to two until PHP's date objects count the days instead).

If PHP still does not stop, check four things:

1. `docker compose exec app php -v` shows `with Xdebug`.
2. The request carries `XDEBUG_TRIGGER`.
3. `docker compose logs app` shows the address after `Tried:` (`localhost` means `client_host` is unset; `host.docker.internal` needs `extra_hosts: ["host.docker.internal:host-gateway"]` on plain Linux plus a listening IDE on port `9003`; `buggregator` means check `XDEBUG_PROXY_ADDR`).
4. The breakpoint path starts with the container path (`/var/www/html/...`).

## Run the example
Clone the [`xdebug-docker` example](https://github.com/buggregator/examples/tree/master/xdebug-docker) (Docker, ports `8000` and `8080` available):

```bash
git clone https://github.com/buggregator/examples.git
cd examples/xdebug-docker
docker compose up -d --build
```

Add `/var/www/html/src/Stay.php:13` under **Breakpoints** at `http://localhost:8000/xdebug`, then open `http://localhost:8080/?XDEBUG_TRIGGER=1` and step through the code. After editing `xdebug.ini`, rebuild with `docker compose up -d --build`.

Keep this setup on your own machine: anyone who can open the Xdebug page can step through your requests. If you leave a request paused, the proxy releases it after ten minutes. See the [Xdebug overview](/features/xdebug), the [Xdebug Docker docs](https://docs.buggregator.dev/config/xdebug.html#docker), or [watch the walkthrough on YouTube](https://youtu.be/vSh-XR1QliM).
