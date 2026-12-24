import { HERO_START, phoneScreen, sendTo, writeCall, type CallId, type Destination, type Lock } from '~/shared/lib/dumps/hero'

/** The state of the hero: the switch, line 11 and the script that waits. */
export function useDumpHero() {
  const state = ref(HERO_START)
  return {
    state: readonly(state),
    screen: computed(() => phoneScreen(state.value)),
    destination: computed({
      get: () => state.value.destination,
      set: (to: Destination) => { state.value = sendTo(state.value, to) },
    }),
    pickCall: (call: CallId) => { state.value = writeCall(state.value, call) },
    release: (lock: Lock) => { state.value = { ...state.value, lock } },
  }
}
