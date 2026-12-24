// The place where one game of the 404 page plays. Every game is a module with
// `mount(root, { texts, theme, sound })`; it fills `root` and gives back a way
// to stop it. `pageKeys`: the keys are also the game's while nothing on the page
// has the focus. `play` starts a round and takes the focus. `onOver`
// and `onPlay` tell the page when a round ends and a new one begins. The stage keeps the rule «one game at a time»: a game that comes
// late, after another choice or after the page is gone, is never started.

export type RoundEnd = { title: string, result: string }
export type GameTexts = Record<string, string>
export type GameOptions = { texts: GameTexts, theme: 'dark' | 'light', sound: boolean, pageKeys: boolean, onOver: (end: RoundEnd) => void, onPlay: () => void }
export type RunningGame = { stop: () => void, setSound: (isOn: boolean) => void, setTheme: (theme: GameOptions['theme']) => void, play: () => void }
export type GameModule = { mount: (root: HTMLElement, options: GameOptions) => RunningGame }

export function gameStage() {
  let running: RunningGame | undefined
  let turn = 0

  function stop() {
    turn++
    running?.stop()
    running = undefined
  }

  return {
    stop,
    setSound: (isOn: boolean) => running?.setSound(isOn),
    begin: () => running?.play(),
    /** Stops the game before it, loads this one and starts it. False: the stage was given to another one meanwhile. */
    async play(load: () => Promise<GameModule>, root: HTMLElement, options: () => GameOptions): Promise<boolean> {
      stop()
      const mine = turn
      const game = await load()
      if (mine !== turn) return false
      running = game.mount(root, options())
      return true
    },
  }
}
