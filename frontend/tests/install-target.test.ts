// Run: npm run test:install (node --test). Hero install box: which tab a
// browser gets, and the two lines each binary tab shows.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_INSTALL_TARGET, detectInstallTarget, binaryOsOf, binaryOneLiners, binaryCommands,
} from '../app/composables/useServerBinary.ts'
import { PORTS } from '../app/data/home-start.ts'

const UA = {
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  win: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  chromeos: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
}

test('desktop browsers get their own OS tab', () => {
  assert.equal(detectInstallTarget(UA.mac), 'macos')
  assert.equal(detectInstallTarget(UA.win), 'windows')
  assert.equal(detectInstallTarget(UA.linux), 'linux')
  assert.equal(detectInstallTarget('', 'Windows'), 'windows')
})

test('phones, tablets, ChromeOS and unknown browsers get the install command', () => {
  assert.equal(binaryOsOf(DEFAULT_INSTALL_TARGET), 'unix', 'the first screen says «one binary»')
  for (const ua of [UA.android, UA.iphone, UA.chromeos, 'SomeBot/1.0']) assert.equal(detectInstallTarget(ua), DEFAULT_INSTALL_TARGET, ua)
  assert.equal(detectInstallTarget(UA.mac, '', 5), DEFAULT_INSTALL_TARGET, 'iPad in desktop mode')
})

test('each tab maps to the binary OS family, Docker to none', () => {
  assert.equal(binaryOsOf('macos'), 'unix')
  assert.equal(binaryOsOf('linux'), 'unix')
  assert.equal(binaryOsOf('windows'), 'windows')
  assert.equal(binaryOsOf('docker'), null)
})

test('binary tabs show install + start, start bound to 127.0.0.1 on one line', () => {
  for (const os of ['unix', 'windows'] as const) {
    const lines = binaryOneLiners(os)
    assert.equal(lines.length, 2)
    assert.equal(lines[0], binaryCommands(os)[0], 'same install command as Get started')
    assert.ok(!lines[1].includes('\n'))
    assert.match(lines[1], /HTTP_ADDR="?127\.0\.0\.1:8000/)
  }
  assert.match(binaryOneLiners('unix')[1], / ~\/\.local\/bin\/buggregator$/)
  assert.doesNotMatch(binaryOneLiners('windows')[1], /VAR_DUMPER/)
  assert.match(binaryOneLiners('windows')[1], /; & "\$env:LOCALAPPDATA\\Programs\\buggregator\\buggregator\.exe"$/)
})

// A port left out stays open to the network: the binary listens on all interfaces.
test('the start line binds every port of the server to 127.0.0.1', () => {
  const bound = (line: string) => [...line.matchAll(/(\w+_ADDR) ?= ?"?127\.0\.0\.1:(\d+)/g)].map(m => `${m[1]} ${m[2]}`).sort()
  const ports = (line: string) => bound(line).map(b => Number(b.split(' ')[1])).sort((a, b) => a - b)
  const all = [...PORTS].sort((a, b) => a - b)
  for (const line of [binaryOneLiners('unix')[1]!, binaryCommands('unix').at(-1)!]) {
    assert.deepEqual(ports(line), all)
    assert.ok(bound(line).includes('MQTT_ADDR 1883'))
  }
  for (const line of [binaryOneLiners('windows')[1]!, binaryCommands('windows').join('\n')]) {
    assert.deepEqual(ports(line), all.filter(p => p !== 9912), 'no VarDumper on Windows')
    assert.ok(bound(line).includes('MQTT_ADDR 1883'))
  }
})

test('a feature adds variables to the run command and moves a listener', () => {
  const env = { PROXY_ADDR: '127.0.0.1:8081', BROADCAST_UPSTREAM: 'http://localhost:8080' }
  const run = binaryCommands('unix', { env }).at(-1)!
  assert.match(run, /PROXY_ADDR=127\.0\.0\.1:8081 /)
  assert.doesNotMatch(run, /127\.0\.0\.1:8080/)
  assert.match(run, /BROADCAST_UPSTREAM=http:\/\/localhost:8080 \\\n {2}~\/\.local/)
  assert.ok(binaryCommands('windows', { env }).includes('$env:PROXY_ADDR = "127.0.0.1:8081"'))
})

test('flags of a feature page go to the end of the run line only', () => {
  for (const os of ['unix', 'windows'] as const) {
    const plain = binaryCommands(os)
    const flagged = binaryCommands(os, { args: '-db buggregator.db' })
    assert.deepEqual(flagged.slice(0, -1), plain.slice(0, -1))
    assert.equal(flagged.at(-1), `${plain.at(-1)} -db buggregator.db`)
    assert.deepEqual(binaryCommands(os, { env: undefined, args: undefined }), plain)
  }
})
