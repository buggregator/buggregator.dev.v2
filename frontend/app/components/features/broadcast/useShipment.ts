import { eventsOf, playMoments, shipMoments, ORDER_CHANNEL, PUBLIC_CHANNEL, type CaseId, type Moment } from './broadcast-story'

// The event flies between the three panels only where they stand side by side.
const SIDE_BY_SIDE = '(min-width: 1280px)'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * The order of the hero: which case is played, how far its event got and which
 * channel is open. The page opens with the lost value, already sent. `ship`
 * plays the case again and stops a run that is still going.
 */
export function useShipment() {
  const caseId = ref<CaseId>('lost')
  const isSent = ref(true)
  const flight = ref<Moment['flight']>(null)
  const openChannel = ref(ORDER_CHANNEL)
  // True once the visitor shipped: the new row slides in, not on page load.
  const isFresh = ref(false)

  const events = computed(() => eventsOf(caseId.value, isSent.value))
  const isDelivered = computed(() => isSent.value && caseId.value === 'ok')

  let stop = () => {}

  function show(moment: Moment) {
    const hasArrived = moment.isSent && !isSent.value
    isSent.value = moment.isSent
    flight.value = moment.flight
    if (hasArrived && caseId.value === 'wrong') openChannel.value = PUBLIC_CHANNEL
  }

  function ship(id: CaseId = caseId.value) {
    stop()
    caseId.value = id
    isSent.value = false
    isFresh.value = true
    openChannel.value = ORDER_CHANNEL
    const isAnimated = window.matchMedia(SIDE_BY_SIDE).matches && !window.matchMedia(REDUCED_MOTION).matches
    stop = playMoments(shipMoments(id, isAnimated), show)
  }

  onBeforeUnmount(() => stop())

  return { caseId, isSent, flight, openChannel, isFresh, events, isDelivered, ship }
}
