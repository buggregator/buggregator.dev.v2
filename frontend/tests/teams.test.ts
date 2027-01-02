// Run: npm run test:teams (node --test). The logic of /features/teams (#12196):
// who gets in, the Helm command and its objects, what a restart leaves, the
// project in the address, the story.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { allowed, door, DOMAIN, GUEST_EMAIL, reason, VISITORS, type SignInProvider } from '../app/components/features/teams/access.ts'
import { clusterObjects, FIRST_CHOICES, HELM_CHOICES, helmCommand, helmError, type HelmChoices } from '../app/components/features/teams/helm.ts'
import { hashKey, pixelBug } from '../app/components/features/teams/pixel-bug.ts'
import { ADDRESSES, isSentryNumber, projectNote, toProjectKey } from '../app/components/features/teams/project-word.ts'
import { afterRestart, restartNote } from '../app/components/features/teams/restart.ts'
import { feedOf, inProject, LAST_PLAYED, PEOPLE, PROJECTS, STORY } from '../app/components/features/teams/story.ts'

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`fixtures/${name}`, import.meta.url), 'utf8'))
const PROVIDERS: SignInProvider[] = ['google', 'github', 'keycloak']
const listOf = (hasDomain: boolean, hasEmail: boolean) => ({ domains: hasDomain ? [DOMAIN] : [], emails: hasEmail ? [GUEST_EMAIL] : [] })
const visitor = (id: string) => VISITORS.find(v => v.id === id)!

// team-access.json: the answers of internal/auth/access.go of server 2.23.0
// for these five people, printed by a small Go program around that file.
test('who gets in is what the server answers, for every provider and list', () => {
  const answers: Record<string, string[]> = fixture('team-access.json')
  assert.equal(Object.keys(answers).length, 12)
  for (const provider of PROVIDERS) {
    for (const hasDomain of [true, false]) {
      for (const hasEmail of [true, false]) {
        const key = `${provider} domain=${hasDomain} email=${hasEmail}`
        const { inside, outside, isOpen } = door(provider, listOf(hasDomain, hasEmail))
        assert.deepEqual(inside.map(v => v.id), answers[key], key)
        assert.equal(inside.length + outside.length, 5)
        assert.equal(isOpen, !hasDomain && !hasEmail)
      }
    }
  }
})

test('Google counts the Workspace, the others the address after the last @', () => {
  const list = listOf(true, false)
  assert.equal(allowed({ email: 'a@elsewhere.example', isVerified: true, workspace: DOMAIN }, 'google', list), true)
  assert.equal(allowed({ email: 'a@elsewhere.example', isVerified: true, workspace: DOMAIN }, 'github', list), false)
  assert.equal(allowed({ email: `"a@b"@${DOMAIN}`, isVerified: true }, 'keycloak', list), true)
  assert.equal(allowed({ email: `a@not-${DOMAIN}`, isVerified: true }, 'keycloak', list), false)
  assert.equal(allowed({ email: GUEST_EMAIL, isVerified: false }, 'github', listOf(false, true)), false)
})

test('the line under a person gives the reason that counts', () => {
  assert.equal(reason(visitor('nina'), 'google', listOf(true, true)), 'Private Google account, made with her work address. Google counts the Workspace, not the address')
  assert.equal(reason(visitor('nina'), 'google', listOf(false, true)), 'Private Google account, made with her work address. Not on the list')
  assert.equal(reason(visitor('nina'), 'github', listOf(false, true)), 'Work account. Not on the list')
  assert.equal(reason(visitor('nina'), 'github', listOf(true, true)), 'Work account')
  assert.equal(reason(visitor('paul'), 'github', listOf(true, true)), 'Never confirmed his address. That does not count')
  assert.equal(reason(visitor('eve'), 'github', listOf(true, true)), 'Found the address of your server. Not on the list')
  assert.equal(reason(visitor('eve'), 'google', listOf(false, false)), 'Sees every event you have')
  assert.equal(reason(visitor('max'), 'google', listOf(false, false)), 'Work account')
})

test('the verdict counts the people, and an open door warns about its provider', () => {
  assert.match(door('google', listOf(true, true)).verdict, /^2 of 5 get in\. /)
  assert.match(door('google', listOf(true, false)).verdict, /^1 of 5 gets in\. /)
  assert.match(door('keycloak', listOf(true, true)).verdict, /^3 of 5 get in\. /)
  assert.match(door('google', listOf(false, false)).verdict, /Google account.*`Internal`/)
  assert.match(door('github', listOf(false, false)).verdict, /GitHub account/)
  assert.match(door('keycloak', listOf(false, false)).verdict, /User registration/)
})

// team-helm.json: every command of the page run with the chart of
// helm-chart#26 (the MQTT port), `helm template` in place of `helm install`.
test('every combination gives a command the chart knows, and the objects it makes', () => {
  const rendered: Record<string, { objects?: string[], error?: string }> = fixture('team-helm.json')
  assert.equal(Object.keys(rendered).length, 32)
  for (let i = 0; i < 32; i++) {
    const choices = Object.fromEntries(HELM_CHOICES.map((c, n) => [c.id, Boolean((i >> n) & 1)])) as HelmChoices
    const answer = rendered[helmCommand(choices)]
    assert.ok(answer, helmCommand(choices))
    assert.equal(helmError(choices), answer.error ?? null)
    const drawn = clusterObjects(choices)
    if (answer.error) {
      assert.deepEqual(drawn, [])
      continue
    }
    const made = answer.objects!.filter(o => !o.startsWith('ServiceAccount '))
    const card = (title: string) => drawn.find(o => o.title === title)
    const ofChart = (start: string) => made.find(o => o.startsWith(start))
    assert.ok(ofChart('Deployment ') && card('One pod'))
    assert.ok(ofChart('PersistentVolumeClaim ') && card('5 GiB disk'))
    assert.equal(ofChart('Service buggregator ')!.split(' ')[2], card('Service')!.text.replaceAll(', ', ','))
    assert.equal(ofChart('Ingress ')?.split(' ')[2], card('Ingress')?.kind)
    assert.equal(Boolean(ofChart('ServiceMonitor ')), Boolean(card('ServiceMonitor')))
    const outside = ofChart('Service buggregator-tcp ')?.split(' ')[2]?.split(',')
    assert.deepEqual(outside, card('Second Service')?.text.match(/\d{4}/g) ?? undefined)
    // The Secret is the visitor's own: the chart makes none.
    assert.equal(ofChart('Secret '), undefined)
    assert.equal(Boolean(card('Sign-in')), choices.signIn)
    assert.equal(made.length + (choices.signIn ? 1 : 0), drawn.length)
  }
})

test('the page starts with the browser and sign-in', () => {
  assert.equal(helmCommand(FIRST_CHOICES), `helm install buggregator \\
  oci://ghcr.io/buggregator/helm-chart/buggregator \\
  -f ingress.yaml \\
  --set auth.enabled=true \\
  --set auth.existingSecret=buggregator-auth \\
  -f sso.yaml`)
})

test('what a restart leaves, in all four combinations', () => {
  const fates = (isDatabaseInFile: boolean, areFilesOnDisk: boolean) => afterRestart({ isDatabaseInFile, areFilesOnDisk }).map(t => t.fate)
  assert.deepEqual(fates(true, true), ['live', 'live', 'live', 'live', 'live'])
  assert.deepEqual(fates(true, false), ['live', 'half', 'live', 'live', 'live'])
  assert.deepEqual(fates(false, true), ['gone', 'gone', 'gone', 'gone', 'gone'])
  assert.deepEqual(fates(false, false), ['gone', 'gone', 'gone', 'gone', 'gone'])
  assert.equal(afterRestart({ isDatabaseInFile: false, areFilesOnDisk: true })[2]!.result, 'Signed out')
  assert.equal(afterRestart({ isDatabaseInFile: true, areFilesOnDisk: false })[1]!.result, 'Listed, but 404')
  assert.equal(new Set([[true, true], [true, false], [false, true], [false, false]]
    .map(([a, b]) => restartNote({ isDatabaseInFile: a!, areFilesOnDisk: b! }))).size, 4)
  assert.match(restartNote({ isDatabaseInFile: false, areFilesOnDisk: true }), /files still lie on the disk/)
  assert.match(restartNote({ isDatabaseInFile: false, areFilesOnDisk: false }), /That is the default/)
})

test('a typed name becomes a key, whatever was typed', () => {
  assert.equal(toProjectKey('My Shop'), 'myshop')
  assert.equal(toProjectKey('<img src=x onerror=alert(1)>'), 'imgsrcxonerroralert1')
  assert.equal(toProjectKey('a_b-C9'), 'a_b-c9')
  assert.equal(toProjectKey('x'.repeat(40)).length, 24)
  assert.equal(toProjectKey('проект'), '')
})

test('a number in a Sentry address is not a project, and no key is the default one', () => {
  assert.deepEqual(['1', '42', 'shop1', '1a', ''].map(isSentryNumber), [true, true, false, false, false])
  assert.equal(projectNote('1').isWarning, true)
  assert.equal(projectNote('1').project, 'default')
  assert.equal(projectNote('').project, 'default')
  assert.equal(projectNote('').isWarning, false)
  assert.equal(projectNote('shop').project, 'shop')
  assert.deepEqual(ADDRESSES.map(a => `${a.before}shop${a.after}`), [
    'http://sentry@bugs:8000/shop', 'smtp://shop:any@bugs:1025', 'http://inspector:shop@bugs:8000',
    'http://profiler:shop@bugs:8000', 'ray:shop@bugs', '$logger->error(\'Payment failed\', [\'project\' => \'shop\'])',
  ])
})

test('the figure of a project is the one the app draws', () => {
  assert.equal(hashKey(''), 0x811C9DC5)
  assert.equal(hashKey('a'), 0xE40C292C)
  assert.deepEqual(['*', 'default', 'shop'].map(key => pixelBug(key).hue.name), ['slate', 'orange', 'indigo'])
  assert.deepEqual(pixelBug('*').hue.dark, { tile: '#232c3d', ink: '#94a3b8', eye: '#111827' })
  for (const { cells } of ['shop', 'payments', 'staging', 'storefront'].map(pixelBug)) {
    const set = new Set(cells.map(([x, y]) => `${x},${y}`))
    assert.ok(cells.every(([x, y]) => set.has(`${6 - x},${y}`)))
  }
})

test('the story: the fix adds two events on top, for both; it plays to the shared error', () => {
  const [broken, , , fixed, stranger] = STORY
  assert.equal(feedOf(broken!).length, 6)
  assert.equal(feedOf(broken!)[0]!.id, 'timeout')
  assert.deepEqual(feedOf(fixed!).slice(0, 3).map(e => e.id), ['sent', 'captured-again', 'timeout'])
  assert.deepEqual(feedOf(stranger!), feedOf(fixed!))
  assert.deepEqual([STORY[LAST_PLAYED]!.left, STORY[LAST_PLAYED]!.right], ['event', 'event'])
  for (const step of STORY) {
    const feed = feedOf(step)
    assert.equal(new Set(feed.map(e => e.id)).size, feed.length)
    assert.equal(step.right === 'refused', step.visitor === 'eve')
    assert.ok(!step.message || PEOPLE[step.message.from])
    for (const { key } of PROJECTS) assert.ok(inProject(feed, key).length > 0, key)
  }
  assert.equal(inProject(feedOf(fixed!), 'staging').length, 4)
  assert.equal(inProject(feedOf(fixed!), 'all').length, 8)
})
