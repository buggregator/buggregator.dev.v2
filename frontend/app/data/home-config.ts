// The config of the home page: `buggregator.yaml` for a team. Started with
// server 2.23.0 (#12114).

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
