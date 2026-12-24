// The commands of the page. RECORD was run on 2.23.0; the tree beside it is its result.
export const RECORD = `# record one request
php -d xdebug.mode=trace -d xdebug.trace_format=1 \\
    -d xdebug.collect_return=1 \\
    -d xdebug.start_with_request=yes \\
    -d xdebug.output_dir=/tmp/traces public/index.php

# send the file
curl -H 'X-Buggregator-Event: xdebug-trace' \\
     -H 'X-Buggregator-Trace-Url: POST /checkout' \\
     --data-binary @/tmp/traces/trace.1234567890.xt.gz \\
     http://127.0.0.1:8000/

# {"status":true}`

export const PHP_INI = `xdebug.mode=debug
xdebug.client_host=127.0.0.1
xdebug.client_port=9003
xdebug.start_with_request=trigger`

export const WITH_IDE = `XDEBUG_PROXY_ENABLED=true             # Xdebug connects to 9003
XDEBUG_PROXY_IDE_ADDR=127.0.0.1:9004  # set this port in PhpStorm: PHP, Debug, Xdebug`

export const compose = (imageTag: string) => `services:
  buggregator:
    image: ghcr.io/buggregator/server:${imageTag}
    ports:
      - 127.0.0.1:8000:8000
    environment:
      XDEBUG_PROXY_ENABLED: "true"
      XDEBUG_PROXY_ADDR: 0.0.0.0:9003

  app:   # your PHP container
    environment:
      XDEBUG_CONFIG: "client_host=buggregator"`
