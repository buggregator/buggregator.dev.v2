// What the panel of the plugin shows for its two settings: the address it
// opens and whether the plugin starts Trap. From docs, config/phpstorm-plugin.

export const TRAP_PORT = 5007

export type PanelSettings = { url: string, isAuto: boolean }

export const SETTING_EXAMPLES: Array<PanelSettings & { id: string, label: string }> = [
  { id: 'server', label: 'Server on your machine', url: 'http://127.0.0.1:8000', isAuto: false },
  { id: 'team', label: 'Server of the team', url: 'http://192.168.1.20:8000', isAuto: false },
  { id: 'trap', label: 'Trap, as installed', url: `http://127.0.0.1:${TRAP_PORT}`, isAuto: true },
]

export type PanelView = 'nothing' | 'trap' | 'trapOff' | 'ownServer' | 'teamServer'

/** What stands behind the address. */
export function panelView({ url, isAuto }: PanelSettings): PanelView {
  const match = url.trim().match(/^https?:\/\/([^/:\s]+)(?::(\d+))?(?:\/\S*)?$/i)
  if (!match) return 'nothing'
  const isLocal = ['127.0.0.1', 'localhost'].includes(match[1]!.toLowerCase())
  if (isLocal && Number(match[2]) === TRAP_PORT) return isAuto ? 'trap' : 'trapOff'
  return isLocal ? 'ownServer' : 'teamServer'
}

export type PanelNote = { tone: 'plain' | 'ok' | 'warn', text: string }

/** What to know or to change; code stands in backticks. */
export function panelNote(settings: PanelSettings): PanelNote {
  const view = panelView(settings)
  if (view === 'nothing') return { tone: 'plain', text: 'Nothing to show yet.' }
  if (view === 'trap') return { tone: 'ok', text: 'This is how the plugin comes. Your project needs `buggregator/trap` and the IDE a PHP interpreter.' }
  if (view === 'trapOff') return { tone: 'warn', text: 'Turn on “Run automatically”, or press Start in the panel.' }
  if (settings.isAuto) return { tone: 'warn', text: 'It works, but the plugin still looks for `vendor/bin/trap` in your project. Turn “Run automatically” off.' }
  return { tone: 'ok', text: 'Nothing in your project is needed, and the language does not matter.' }
}
