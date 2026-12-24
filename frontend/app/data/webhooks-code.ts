import type { CodeLang } from '../shared/lib/code/code-pieces.ts'

// The samples of /features/webhooks. The three receivers were run with 2.23.0
// (#12160, #12188); n8n and Helm are from the docs.
export type Sample = { id: string, label: string, lang: CodeLang, code: string }

export const CONFIG_TABS: Sample[] = [
  {
    id: 'yaml',
    label: 'buggregator.yaml',
    lang: 'config',
    code: `# buggregator.yaml
webhooks:
  - event: sentry
    url: http://127.0.0.1:3000/
    headers:
      X-Webhook-Secret: change-me

  - event: "*"          # every type
    url: https://hooks.northwind.example/all
    verify_ssl: true    # default: false
    retry: false        # default: true`,
  },
  {
    id: 'n8n',
    label: 'With n8n',
    lang: 'config',
    code: `# compose.yaml
services:
  buggregator:
    image: ghcr.io/buggregator/server:2.23.0
    ports: ["127.0.0.1:8000:8000"]
    volumes: ["./buggregator.yaml:/buggregator.yaml:ro"]
  n8n:
    image: docker.n8n.io/n8nio/n8n
    ports: ["127.0.0.1:5678:5678"]
    volumes: ["n8n-data:/home/node/.n8n"]
volumes: { n8n-data: {} }

# buggregator.yaml: the name of the service is the host
webhooks:
  - event: sentry
    url: http://n8n:5678/webhook/buggregator`,
  },
  {
    id: 'helm',
    label: 'Helm',
    lang: 'config',
    code: `# values.yaml of the Helm chart
config:
  webhooks:
    - event: sentry
      url: https://hooks.northwind.example/buggregator
      headers:
        X-Webhook-Secret: change-me`,
  },
]

export const SCRIPT_TABS: Sample[] = [
  {
    id: 'node',
    label: 'Node.js',
    lang: 'js',
    code: `// hook.mjs: HOOK_SECRET=change-me CHAT_URL=https://… node hook.mjs
import { createServer } from 'node:http'

createServer(async (req, res) => {
  if (req.headers['x-webhook-secret'] !== process.env.HOOK_SECRET) {
    return res.writeHead(401).end()
  }
  const event = JSON.parse(Buffer.concat(await req.toArray()))
  res.writeHead(204).end() // answer at once, then work

  const { exception, message, logentry } = event.payload
  const note = logentry ?? message
  const error = exception?.values?.at(-1)?.value
    ?? note?.formatted ?? note?.message ?? note
  const text = \`\${event.project}: \${error}\`
  console.log(text)

  // a chat wants its own JSON; for Slack that is { text }
  if (!process.env.CHAT_URL) return
  await fetch(process.env.CHAT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }).catch(console.error)
}).listen(3000)`,
  },
  {
    id: 'python',
    label: 'Python',
    lang: 'python',
    code: `# HOOK_SECRET=change-me python3 hook.py
import json, os
from http.server import BaseHTTPRequestHandler, HTTPServer

class Hook(BaseHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"]))
        ok = self.headers.get("X-Webhook-Secret") == os.environ["HOOK_SECRET"]
        self.send_response(204 if ok else 401)
        self.end_headers()
        if ok:
            event = json.loads(body)
            payload = event["payload"]
            found = payload.get("exception", {}).get("values")
            note = payload.get("logentry") or payload.get("message")
            if isinstance(note, dict):
                note = note.get("formatted") or note.get("message")
            error = found[-1]["value"] if found else note
            print(f'{event["project"]}: {error}', flush=True)

HTTPServer(("127.0.0.1", 3000), Hook).serve_forever()`,
  },
  {
    id: 'php',
    label: 'PHP',
    lang: 'php',
    code: `<?php // HOOK_SECRET=change-me php -S 127.0.0.1:3000 hook.php
if (!hash_equals(getenv('HOOK_SECRET'), $_SERVER['HTTP_X_WEBHOOK_SECRET'] ?? '')) {
    http_response_code(401);
    return;
}

$event = json_decode(file_get_contents('php://input'), true);
$payload = $event['payload'];
$note = $payload['logentry'] ?? $payload['message'] ?? '';
$values = $payload['exception']['values'] ?? [];
$error = end($values)['value'] ?? $note['formatted'] ?? $note['message'] ?? $note;

error_log("{$event['project']}: {$error}");
http_response_code(204);`,
  },
]

const setupConfig = (host: string) => `webhooks:
  - event: sentry
    url: http://${host}:3000/
    headers:
      X-Webhook-Secret: change-me`

// From inside a container 127.0.0.1 is the container itself.
export const SETUP_CONFIG: Sample[] = [
  { id: 'binary', label: 'Binary', lang: 'config', code: setupConfig('127.0.0.1') },
  { id: 'docker', label: 'Docker', lang: 'config', code: `# On Linux let your script listen on 0.0.0.0\n${setupConfig('host.docker.internal')}` },
]

export const SETUP_ERROR: Sample = {
  id: 'curl',
  label: 'curl',
  lang: 'sh',
  code: `$ curl http://127.0.0.1:8000/api/shop/store/ \\
  -H 'Content-Type: application/json' \\
  -H 'X-Sentry-Auth: Sentry sentry_version=7, sentry_key=sentry' \\
  -d '{"message":"Order failed","level":"error"}'`,
}

export const SELF_CONFIG: Sample = {
  id: 'self',
  label: 'buggregator.yaml',
  lang: 'config',
  code: `webhooks:
  - event: sentry
    url: http://127.0.0.1:8000/hook`,
}
