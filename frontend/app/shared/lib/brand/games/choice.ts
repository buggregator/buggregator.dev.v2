// The games of the 404 page. Every visit opens a random one.
export const GAMES = ['plane', 'periscope', 'shelves'] as const
export type GameId = typeof GAMES[number]

export const randomGame = (random: () => number = Math.random): GameId => GAMES[Math.floor(random() * GAMES.length)]!
