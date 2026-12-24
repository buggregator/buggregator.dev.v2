import type { GameModule, GameTexts } from '~/shared/lib/brand/games/stage'

/** Games of the 404 page that are modules. The aeroplane is a component of its own (BugYard.vue). */
export type StageGame = { hasSound: boolean, load: () => Promise<{ game: GameModule, texts: Record<string, GameTexts> }> }

// Code, words and styles of a game come together, and only when it is chosen.
export const STAGE_GAMES: Record<'periscope', StageGame> = {
  periscope: {
    hasSound: true,
    load: async () => {
      const [game, texts] = await Promise.all([
        import('~/shared/lib/brand/games/periscope.js'),
        import('~/shared/lib/brand/games/periscope.texts.json'),
        import('~/assets/css/game-periscope.css'),
      ])
      return { game: game as unknown as GameModule, texts: texts.default }
    },
  },
}
