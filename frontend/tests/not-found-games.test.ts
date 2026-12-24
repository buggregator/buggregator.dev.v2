import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
// The switch of the games on the 404 page: one game at a time, the choice is kept.
import { DEFAULT_GAME, GAMES, keepGame, readGame } from '../app/shared/lib/brand/games/choice.ts'
import { gameStage, type GameModule } from '../app/shared/lib/brand/games/stage.ts'

const root = {} as HTMLElement
const options = () => ({ texts: {}, theme: 'dark' as const, sound: false, pageKeys: true })

function fake(name: string, log: string[]): GameModule {
  return { mount: () => { log.push(`${name} on`); return { stop: () => { log.push(`${name} off`) }, setSound: () => {}, setTheme: () => {}, play: () => {} } } }
}

test('the game before is stopped when another one is chosen', async () => {
  const log: string[] = [], stage = gameStage()
  assert.equal(await stage.play(async () => fake('a', log), root, options), true)
  assert.equal(await stage.play(async () => fake('b', log), root, options), true)
  stage.stop()
  stage.stop()
  assert.deepEqual(log, ['a on', 'a off', 'b on', 'b off'])
})

test('a game that comes after another choice or after the page is gone never starts', async () => {
  const log: string[] = [], stage = gameStage()
  let come = (_: GameModule) => {}
  const late = stage.play(() => new Promise((resolve) => { come = resolve }), root, options)
  await stage.play(async () => fake('b', log), root, options)
  come(fake('a', log))
  assert.equal(await late, false)
  assert.deepEqual(log, ['b on'])

  const last = stage.play(async () => fake('c', log), root, options)
  stage.stop()
  assert.equal(await last, false)
  assert.deepEqual(log, ['b on', 'b off'])
})

test('the choice is kept; an unknown one or a closed storage gives the first game', () => {
  const kept = new Map<string, string>()
  const storage = () => ({ getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v) } })
  assert.equal(readGame(storage), DEFAULT_GAME)
  keepGame(storage, 'periscope')
  assert.equal(readGame(storage), 'periscope')
  kept.forEach((_, key) => kept.set(key, 'chess'))
  assert.equal(readGame(storage), DEFAULT_GAME)
  const closed = () => { throw new Error('SecurityError') }
  assert.equal(readGame(closed), DEFAULT_GAME)
  assert.doesNotThrow(() => keepGame(closed, 'plane'))
})

test('every game has its name, and the words of a game are the same set, in three languages', () => {
  const read = (path: string) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
  const sets = ['periscope', 'shelves'].map(game => read(`app/shared/lib/brand/games/${game}.texts.json`))
  for (const lang of ['en', 'ru', 'es']) {
    const { games } = read(`i18n/locales/${lang}.json`).notFound
    for (const game of GAMES) assert.ok(games[game], `${lang} ${game}`)
    for (const words of sets) assert.deepEqual(Object.keys(words[lang]), Object.keys(words.en), lang)
  }
})
