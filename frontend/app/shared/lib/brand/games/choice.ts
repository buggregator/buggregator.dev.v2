// The games of the 404 page and the one the visitor chose, kept in the browser.
export const GAMES = ['plane', 'periscope', 'shelves'] as const
export type GameId = typeof GAMES[number]

export const DEFAULT_GAME: GameId = 'plane'
const KEY = 'bug404.game'

const isGame = (value: unknown): value is GameId => GAMES.includes(value as GameId)

/** The kept choice; the default one when there is none, it is unknown or the browser keeps nothing. */
export function readGame(storage: () => Pick<Storage, 'getItem'>): GameId {
  try {
    const value = storage().getItem(KEY)
    return isGame(value) ? value : DEFAULT_GAME
  }
  catch { return DEFAULT_GAME }
}

export function keepGame(storage: () => Pick<Storage, 'setItem'>, game: GameId): void {
  try { storage().setItem(KEY, game) }
  catch { /* A browser that keeps nothing: the choice lasts until the page is left. */ }
}
