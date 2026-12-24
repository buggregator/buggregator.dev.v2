import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
// The switch of the games on the 404 page: a random game on a visit, one game at a time.
import { GAMES, randomGame } from '../app/shared/lib/brand/games/choice.ts'
import { gameStage, type GameModule } from '../app/shared/lib/brand/games/stage.ts'

const root = {} as HTMLElement
const options = () => ({ texts: {}, theme: 'dark' as const, sound: false, pageKeys: true, onOver: () => {}, onPlay: () => {} })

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

test('a visit opens any of the three games, each as often as the others', () => {
  assert.deepEqual([0, 0.33, 0.34, 0.66, 0.67, 0.9999].map(n => randomGame(() => n)), ['plane', 'plane', 'periscope', 'periscope', 'shelves', 'shelves'])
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
