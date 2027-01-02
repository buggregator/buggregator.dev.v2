// What the chart puts into a cluster, and the command for it. Rendered with
// `helm template` from the chart with the MQTT port (helm-chart#26, server
// 2.25.0) in all combinations: see tests/fixtures/team-helm.json.
import type { TeamIcon } from './team-icons'

export type HelmChoice = 'ingress' | 'signIn' | 'ports' | 'metrics' | 'twoReplicas'
export type HelmChoices = Record<HelmChoice, boolean>

export const FIRST_CHOICES: HelmChoices = { ingress: true, signIn: true, ports: false, metrics: false, twoReplicas: false }

export const HELM_CHOICES: { id: HelmChoice, title: string, text: string }[] = [
  { id: 'ingress', title: 'Open to the browser', text: 'an Ingress for bugs.northwind.example' },
  { id: 'signIn', title: 'Sign-in', text: 'the client and the list of who may enter' },
  { id: 'ports', title: 'Mail, dumps and logs from outside', text: 'the ports an Ingress cannot carry' },
  { id: 'metrics', title: 'Prometheus', text: 'needs the Prometheus Operator' },
  { id: 'twoReplicas', title: 'Two replicas', text: 'twice as safe?' },
]

const OPTIONS: Record<HelmChoice, string[]> = {
  ingress: ['-f ingress.yaml'],
  signIn: ['--set auth.enabled=true', '--set auth.existingSecret=buggregator-auth', '-f sso.yaml'],
  ports: ['--set tcpService.enabled=true', '--set \'tcpService.extraSpec.loadBalancerSourceRanges={203.0.113.0/24}\''],
  metrics: ['--set metrics.enabled=true', '--set metrics.addr=:9090', '--set metrics.serviceMonitor.enabled=true'],
  twoReplicas: ['--set replicaCount=2'],
}

export const HELM_INSTALL = ['helm install buggregator', 'oci://ghcr.io/buggregator/helm-chart/buggregator']

export function helmCommand(choices: HelmChoices): string {
  const options = HELM_CHOICES.filter(c => choices[c.id]).flatMap(c => OPTIONS[c.id])
  return [...HELM_INSTALL, ...options].join(' \\\n  ')
}

export type ClusterObject = { icon: TeamIcon, title: string, kind: string, text: string, tone?: 'pod' | 'added' }

const PORTS = [8000, 1025, 9912, 9913, 8080, 4317, 4318, 1883]
export const METRICS_PORT = 9090

/** The chart's own words when it refuses; null when it installs. */
export const helmError = (choices: HelmChoices): string | null => choices.twoReplicas
  ? 'Error: execution error at (buggregator/templates/deployment.yaml:2:4): replicaCount must be 1: Buggregator keeps its data in SQLite (one writer) on a ReadWriteOnce volume'
  : null

export function clusterObjects(choices: HelmChoices): ClusterObject[] {
  if (helmError(choices)) return []
  const added: Partial<Record<HelmChoice, ClusterObject>> = {
    ingress: { icon: 'world', title: 'Ingress', kind: 'bugs.northwind.example', text: 'The web UI and all that speaks HTTP. Set the timeouts to an hour, or a quiet live feed is cut after 60 s.' },
    signIn: { icon: 'key', title: 'Sign-in', kind: 'Secret', text: 'You make it once: client id, client secret and the key that signs the sessions.' },
    ports: { icon: 'plug', title: 'Second Service', kind: 'LoadBalancer', text: 'Mail 1025, dumps 9912, logs 9913, OpenTelemetry 4317. No password here, so only the addresses you name.' },
    metrics: { icon: 'metrics', title: 'ServiceMonitor', kind: 'Prometheus', text: 'Counters on port 9090, away from the public one.' },
  }
  return [
    { icon: 'server', title: 'One pod', kind: 'Deployment', text: 'One binary, not root, read-only root file system. An update stops the old pod first: a few seconds without the server.', tone: 'pod' },
    { icon: 'database', title: '5 GiB disk', kind: 'PersistentVolumeClaim', text: 'Database and files. Stays after `helm uninstall`.' },
    { icon: 'sitemap', title: 'Service', kind: 'inside the cluster', text: [...PORTS, ...(choices.metrics ? [METRICS_PORT] : [])].join(', ') },
    ...HELM_CHOICES.filter(c => choices[c.id] && added[c.id]).map(c => ({ ...added[c.id]!, tone: 'added' as const })),
  ]
}
