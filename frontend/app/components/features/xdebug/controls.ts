import type { Step } from './debugger'
import type { XDEBUG_ICONS } from './icons'

type Look = { icon: keyof typeof XDEBUG_ICONS, label: string, tone?: 'primary' | 'danger', isNamed?: boolean }

// The commands of the app's Xdebug page, in its order.
export const CONTROLS: Array<{ command: Step | 'release' | 'stop', look: Look }> = [
  { command: 'run', look: { icon: 'play', label: 'Continue', tone: 'primary', isNamed: true } },
  { command: 'over', look: { icon: 'step-over', label: 'Step over' } },
  { command: 'into', look: { icon: 'step-into', label: 'Step into' } },
  { command: 'out', look: { icon: 'step-out', label: 'Step out' } },
  { command: 'release', look: { icon: 'release', label: 'Release', isNamed: true } },
  { command: 'stop', look: { icon: 'stop', label: 'Stop', tone: 'danger', isNamed: true } },
]
