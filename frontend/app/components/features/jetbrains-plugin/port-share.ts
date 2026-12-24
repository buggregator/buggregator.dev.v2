// Two projects open in two windows of the IDE, each with a Trap: who holds
// the port and whose dumps a window shows (docs, config/phpstorm-plugin).
import { TRAP_PORT } from './panel-address.ts'

export const PROJECTS = [
  { name: 'shop', dump: 'dump($order)' },
  { name: 'payments', dump: 'dump($charge)' },
] as const

export type IdeWindow = { name: string, isOpen: boolean, port: number, dumps: string[] }
export type PortVerdict = { tone: 'plain' | 'ok' | 'warn' | 'moved', text: string }

/** What each window shows. */
export function ideWindows(hasOwnPorts: boolean, open: readonly boolean[]): IdeWindow[] {
  const running = PROJECTS.filter((_, i) => open[i]).map(p => p.dump)
  return PROJECTS.map(({ name, dump }, i) => ({
    name,
    isOpen: open[i]!,
    port: hasOwnPorts ? TRAP_PORT + i : TRAP_PORT,
    dumps: !open[i] ? [] : hasOwnPorts ? [dump] : running,
  }))
}

export function portVerdict(hasOwnPorts: boolean, open: readonly boolean[]): PortVerdict {
  const [only, second] = PROJECTS.filter((_, i) => open[i])
  if (!only) return { tone: 'plain', text: 'Both windows are closed.' }
  if (hasOwnPorts) return { tone: 'ok', text: 'Each project has a Trap of its own, and sees only its own dumps.' }
  if (second) return { tone: 'warn', text: `One Trap holds port ${TRAP_PORT}, and both windows show it. The second Trap waits.` }
  return { tone: 'moved', text: `The port is free for the Trap of ${only.name}: it has it now.` }
}
