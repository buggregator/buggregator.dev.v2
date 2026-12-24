import type { CodeTab } from '~/components/features/page/CodeTabs.vue'
import { HELM_INSTALL } from './helm.ts'

// The files of the page. The two for Helm were rendered with chart 3.12.0.
export const INGRESS_YAML = `# ingress.yaml
ingress:
  enabled: true
  className: nginx
  annotations:
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "3600"
  hosts:
    - host: bugs.northwind.example
      paths: [{ path: /, pathType: Prefix }]`

export const SSO_YAML = `# sso.yaml
auth:
  provider: google
  providerUrl: "https://accounts.google.com"
  callbackUrl: "https://bugs.northwind.example/auth/sso/callback"
  allowedDomains: ["northwind.example"]
  allowedEmails: ["tom@studio.example"]

# the Secret, once: client-id, client-secret, jwt-secret
# kubectl create secret generic buggregator-auth --from-literal=…`

export const COMPOSE_YAML = `# compose.yaml
services:
  buggregator:
    image: ghcr.io/buggregator/server:latest
    ports: ["8000:8000", "1025:1025", "9912:9912", "9913:9913"]
    environment:
      DATABASE_DSN: "/data/buggregator.db"
      STORAGE_MODE: "filesystem"
      STORAGE_PATH: "/data/storage"
      ALLOWED_HOSTS: "bugs.northwind.example"
    env_file: [{ path: sso.env, required: false }]
    volumes: ["buggregator-data:/data"]
volumes: { buggregator-data: {} }`

export const RUN_TABS: CodeTab[] = [
  { id: 'compose', label: 'Docker Compose', lang: 'config', code: COMPOSE_YAML },
  { id: 'helm', label: 'Helm', code: `$ ${HELM_INSTALL.join(' \\\n  ')}` },
]

const signInEnv = (provider: string, url?: string) => `# sso.env
AUTH_ENABLED=true
AUTH_PROVIDER=${provider}
${url ? `AUTH_PROVIDER_URL=${url}\n` : ''}AUTH_CLIENT_ID=…
AUTH_CLIENT_SECRET=…
AUTH_CALLBACK_URL=https://bugs.northwind.example/auth/sso/callback
AUTH_JWT_SECRET=…            # a long random string
AUTH_ALLOWED_DOMAINS=northwind.example
AUTH_ALLOWED_EMAILS=tom@studio.example
AUTH_ADMIN_EMAILS=max@northwind.example`

export const SIGN_IN_TABS: CodeTab[] = [
  { id: 'google', label: 'Google', lang: 'env', code: signInEnv('google', 'https://accounts.google.com') },
  { id: 'github', label: 'GitHub', lang: 'env', code: signInEnv('github') },
  { id: 'keycloak', label: 'Keycloak', lang: 'env', code: signInEnv('keycloak', 'https://id.northwind.example/realms/shop') },
  { id: 'oidc', label: 'Any OIDC', lang: 'env', code: signInEnv('oidc', 'https://id.northwind.example') },
]

export const SENTRY_ENV = 'SENTRY_DSN=http://sentry@bugs:8000/shop'
