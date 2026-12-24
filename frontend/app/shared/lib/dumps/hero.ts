// The hero of /features/dumps: where a dump goes, what stands on line 11, and
// what the shop's phone app gets for it.

export type Destination = 'answer' | 'buggregator'
export type CallId = 'dump' | 'table' | 'color' | 'pause'
/** What became of the script that waits in ray()->pause(). */
export type Lock = 'paused' | 'continued' | 'stopped'
export type HeroState = { destination: Destination, call: CallId, lock: Lock }

export type PhoneScreen = 'order' | 'broken' | 'loading' | 'stopped'

export const HERO_START: HeroState = { destination: 'answer', call: 'dump', lock: 'paused' }

/** Only dump() can write into the answer, so «The answer» goes back to it. */
export function sendTo(state: HeroState, destination: Destination): HeroState {
  return { destination, call: destination === 'answer' ? 'dump' : state.call, lock: 'paused' }
}

/** The ray() calls exist only with Buggregator, so picking one moves the switch. */
export function writeCall(state: HeroState, call: CallId): HeroState {
  return { destination: call === 'dump' ? state.destination : 'buggregator', call, lock: 'paused' }
}

export function phoneScreen({ destination, call, lock }: HeroState): PhoneScreen {
  if (destination === 'answer') return 'broken'
  if (call !== 'pause' || lock === 'continued') return 'order'
  return lock === 'paused' ? 'loading' : 'stopped'
}
