// Run: npm run test:opentelemetry (node --test). What arrives for each
// protocol, port and scheme, who writes the path, the Collector's config and
// the dots on the wire of /features/opentelemetry (#12195).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parse } from 'yaml'
import { collectorConfig, copyWords, FIRST_COLLECTOR, tallDrawing, wideDrawing } from '../app/components/features/opentelemetry/collector.ts'
import { PATH_EXAMPLES, routesFor, verdictOf, type EndpointVariable } from '../app/components/features/opentelemetry/otlp-path.ts'
import { PRINTED, RUN_ON, type PortChoice, type Protocol } from '../app/components/features/opentelemetry/otlp-runs.ts'
import { endpointOf, EXAMPLES, FIRST_SETUP, fixFor, isSameAddress, outcomeOf, portOf, withPort } from '../app/components/features/opentelemetry/otlp-setup.ts'
import { WIRE_WIDTH, wireDots, wireLanes } from '../app/components/features/opentelemetry/wire.ts'

const PORTS: PortChoice[] = ['4317', '4318', '8000', 'none']

// The table of menu-and-notes-opentelemetry.md (#12159), row by row.
const NOTES: Array<[protocol: Protocol, isTls: boolean, arrives: boolean[]]> = [
  ['grpc', false, [true, false, false, true]],
  ['http/protobuf', false, [false, true, true, true]],
]

test('the outcomes are the ones of the notes', () => {
  assert.equal(RUN_ON.server, '2.23.0')
  for (const [protocol, isTls, arrives] of NOTES) {
    assert.deepEqual(PORTS.map(port => outcomeOf({ protocol, port, isTls }) === 'arrives'), arrives, protocol)
  }
  for (const protocol of ['grpc', 'http/protobuf'] as const) {
    for (const port of ['4317', '4318', '8000'] as const) assert.notEqual(outcomeOf({ protocol, port, isTls: true }), 'arrives')
  }
  assert.equal(portOf({ protocol: 'grpc', port: 'none', isTls: false }), '4317')
  assert.equal(portOf({ protocol: 'http/protobuf', port: 'none', isTls: false }), '4318')
  assert.match(PRINTED.java.httpToGrpc, /415/)
})

test('the fix always leads to an address that works', () => {
  for (const protocol of ['grpc', 'http/protobuf'] as const) {
    for (const port of PORTS) {
      for (const isTls of [false, true]) {
        let address = { protocol, port, isTls: isTls && port !== 'none' }
        for (let step = 0; step < 2; step++) {
          const outcome = outcomeOf(address)
          if (outcome !== 'arrives') address = { ...address, ...fixFor(outcome, portOf(address)).change }
        }
        assert.equal(outcomeOf(address), 'arrives', `${protocol} ${port} ${isTls}`)
      }
    }
  }
})

test('the examples do what their names say, the first one is the start', () => {
  assert.deepEqual(EXAMPLES.map(e => outcomeOf(e.address)), ['arrives', 'httpToGrpc', 'grpcToHttp', 'httpTls', 'arrives'])
  assert.ok(isSameAddress(EXAMPLES[0]!.address, FIRST_SETUP))
})

test('no address: no scheme, no variable', () => {
  const tls = { ...FIRST_SETUP, isTls: true }
  assert.equal(endpointOf(tls), 'https://127.0.0.1:4318')
  assert.equal(withPort(tls, 'none').isTls, false)
  assert.equal(endpointOf(withPort(tls, 'none')), undefined)
  assert.equal(withPort(tls, '8000').isTls, true)
})

const tones = (variable: EndpointVariable, address: string) => routesFor(variable, address).map(r => r.verdict.tone)
const sent = (variable: EndpointVariable, address: string) => routesFor(variable, address).map(r => r.written + r.added)

test('the four examples of the path', () => {
  assert.deepEqual(PATH_EXAMPLES.map(e => tones(e.variable, e.address)), [
    ['ok', 'ok', 'ok'],
    ['warn', 'warn', 'warn'],
    ['warn', 'ok', 'ok'],
    ['ok', 'ok', 'ok'],
  ])
  assert.deepEqual(sent('all', 'http://127.0.0.1:8000/'), ['traces', 'logs', 'metrics'].map(s => `http://127.0.0.1:8000/v1/${s}`))
  assert.equal(routesFor('all', 'http://127.0.0.1:8000/v1/traces')[1]!.verdict.dumpPath, '/v1/traces/v1/logs')
  assert.equal(sent('one', 'http://127.0.0.1:8000')[0], 'http://127.0.0.1:8000/')
  assert.equal(sent('one', 'http://127.0.0.1:8000')[1], 'http://localhost:4318/v1/logs')
})

test('the path as the server reads it', () => {
  const at = (address: string) => verdictOf(address, 'traces')
  assert.equal(at('http://127.0.0.1:8000/v1/traces/').tone, 'ok')
  assert.match(at('http://127.0.0.1:4318/v1/traces/').text, /404/)
  assert.equal(at('http://127.0.0.1:8000/api/shop/integration/otlp/v1/traces').tone, 'ok')
  assert.match(at('http://127.0.0.1:4318/api/shop/integration/otlp/v1/traces').text, /404/)
  assert.equal(at('http://127.0.0.1:8000/v1/logs').text, 'This path takes logs, not traces.')
  assert.equal(at('http://127.0.0.1:8000/api/x').dumpPath, undefined)
  assert.match(at('http://127.0.0.1:4317/v1/traces').text, /415/)
  assert.match(at('https://127.0.0.1:8000/v1/traces').text, /TLS/)
  assert.match(at('http://127.0.0.1/v1/traces').text, /on 80 /)
})

test('anything may be typed', () => {
  for (const text of ['', ' ', 'x', '127.0.0.1:8000', 'http://', '<img src=x onerror=alert(1)>', 'ftp://a', 'http://[', '%', '/'.repeat(120)]) {
    for (const variable of ['all', 'one'] as const) {
      const routes = routesFor(variable, text)
      assert.equal(routes.length, 3)
      assert.notEqual(routes[0]!.verdict.tone, 'ok', text)
    }
  }
})

test('the Collector config is valid YAML and says what is switched on', () => {
  const read = (change: Partial<typeof FIRST_COLLECTOR>) => parse(collectorConfig({ ...FIRST_COLLECTOR, ...change }).map(l => l.text).join('\n'))
  const all = read({})
  assert.deepEqual(all.service.pipelines.logs.exporters, ['otlp_http/backend', 'otlp_http/buggregator'])
  assert.deepEqual(all.exporters['otlp_http/buggregator'], { endpoint: 'http://buggregator:8000' })
  const some = read({ logs: false, isOld: true, hasProject: true })
  assert.deepEqual(some.service.pipelines.logs.exporters, ['otlp_http/backend'])
  assert.deepEqual(some.service.pipelines.traces.exporters, ['otlp_http/backend', 'otlphttp/buggregator'])
  assert.deepEqual(some.exporters['otlphttp/buggregator'].headers, { 'X-Buggregator-Project': 'shop' })
})

test('the drawing says the same as the config', () => {
  const off = { ...FIRST_COLLECTOR, traces: false, logs: false, metrics: false }
  assert.deepEqual(copyWords(FIRST_COLLECTOR), ['gets a copy'])
  assert.deepEqual(copyWords({ ...FIRST_COLLECTOR, logs: false, hasProject: true }), ['traces, metrics', 'project: shop'])
  assert.deepEqual(copyWords({ ...off, hasProject: true }), ['gets nothing'])
  for (const draw of [wideDrawing, tallDrawing]) {
    const { boxes, lines } = draw(['gets a copy'])
    assert.equal(boxes.filter(b => b.isOurs).length, 1)
    assert.equal(lines.filter(l => l.isCopy).length, 3)
    assert.equal(lines.length, 9)
  }
})

test('the dots run to the port, a refused one fades before it', () => {
  assert.equal(wireLanes(400).length, 3)
  assert.deepEqual(wireDots(0, 400, true), wireDots(1, 400, true))
  const last = wireDots(0.999, 400, true)[0]!
  assert.ok(last.x > WIRE_WIDTH - 1 && Math.abs(last.y - 200) < 1)
  const lost = wireDots(0.96, 400, false)[0]!
  assert.ok(lost.opacity === 0 && lost.x < WIRE_WIDTH * 0.7)
})
