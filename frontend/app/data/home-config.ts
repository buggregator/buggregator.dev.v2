// The two config examples of the home page: a rule of the HTTP proxy and
// `buggregator.yaml` for a team. All were started with server 2.23.0 (#12114).

export type ProxyRule = 'off' | 'wait' | 'answer500' | 'drop' | 'hang'

// `short` stands on the proxy in the picture. Names and results:
// home.news.rules.<id>.
export const PROXY_RULES: { id: ProxyRule, short: string, yaml?: string }[] = [
  { id: 'off', short: 'no rule' },
  { id: 'wait', short: 'delay: 6s', yaml: 'action: pass\n    delay: 6s' },
  { id: 'answer500', short: 'status: 500', yaml: `status: 500\n    body: '{"error": "down"}'` },
  { id: 'drop', short: 'action: reset', yaml: 'action: reset' },
  { id: 'hang', short: 'action: timeout', yaml: 'action: timeout' },
]

// How far a request gets with each rule, step by step; it stays at the last
// one. `in` and `out`: the two sides of the proxy.
export type WalkStop = 'app' | 'in' | 'out' | 'api'
export type WalkStep = { at: WalkStop, look?: 'back' | 'dropped' | 'hidden' }
export const PROXY_WALKS: Record<ProxyRule, WalkStep[]> = {
  off: [{ at: 'app' }, { at: 'in' }, { at: 'in', look: 'hidden' }, { at: 'out', look: 'hidden' }, { at: 'out' }, { at: 'api' }],
  wait: [{ at: 'app' }, { at: 'in' }, { at: 'in' }, { at: 'in' }],
  answer500: [{ at: 'app' }, { at: 'in' }, { at: 'in', look: 'back' }, { at: 'app', look: 'back' }],
  drop: [{ at: 'app' }, { at: 'in' }, { at: 'in', look: 'dropped' }],
  hang: [{ at: 'app' }, { at: 'in' }, { at: 'in' }, { at: 'in' }],
}

export function proxyConfig(id: ProxyRule): string {
  const yaml = PROXY_RULES.find(r => r.id === id)?.yaml
  if (!yaml) return '# no rule: the real API answers'
  return `proxy_rules:
  - name: provider trouble
    host: api.provider.example
    path: /v1/captures
    ${yaml}`
}

export type TeamNeed = 'sso' | 'db' | 'size' | 'proj' | 'hook' | 'prom' | 'k8s'

export const HELM_COMMAND = `helm install buggregator \\
  oci://ghcr.io/buggregator/helm-chart/buggregator`

// The file in its order; Kubernetes is a command, not a part of it.
export const TEAM_CONFIG: { id: Exclude<TeamNeed, 'k8s'>, yaml: string }[] = [
  { id: 'sso', yaml: `auth:
  enabled: true
  provider: github
  client_id: \${AUTH_CLIENT_ID}
  client_secret: \${AUTH_CLIENT_SECRET}
  callback_url: https://bugs.northwind.example/auth/sso/callback
  jwt_secret: \${AUTH_JWT_SECRET}
  allowed_domains: [northwind.example]` },
  { id: 'db', yaml: `database:
  dsn: data.db` },
  { id: 'size', yaml: `retention:
  max_age: 7d
  max_size_mb: 2048` },
  { id: 'proj', yaml: `projects:
  - key: shop
    name: Shop
  - key: payments
    name: Payments` },
  { id: 'hook', yaml: `webhooks:
  - event: sentry
    url: http://n8n:5678/webhook/buggregator` },
  { id: 'prom', yaml: `metrics:
  enabled: true` },
]

export const TEAM_NEEDS: TeamNeed[] = [...TEAM_CONFIG.map(c => c.id), 'k8s']

export type YamlPiece = { text: string, kind?: 'key' | 'comment' }

/** Keys and comments of a small YAML sample; joined the pieces are the sample. */
export function yamlPieces(yaml: string): YamlPiece[] {
  return yaml.split(/^(#.*|\s*(?:- )?[a-z_]+(?=:))/m)
    .map((text, i): YamlPiece => (i % 2 ? { text, kind: text.startsWith('#') ? 'comment' : 'key' } : { text }))
    .filter(p => p.text)
}
