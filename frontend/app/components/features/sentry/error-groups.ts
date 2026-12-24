// How the server groups errors: by type and the first 100 characters of the
// message (computeFingerprint in modules/sentry/fingerprint.go, 2.23.0).
export type ErrorEvent = { type: string, message: string, order: string }
export type ErrorGroup = { type: string, message: string, events: ErrorEvent[] }

export const FINGERPRINT_LENGTH = 100

export function groupErrors(events: ErrorEvent[]): ErrorGroup[] {
  const groups = new Map<string, ErrorGroup>()
  for (const event of events) {
    const key = `${event.type}|${event.message.slice(0, FINGERPRINT_LENGTH)}`
    const group = groups.get(key)
    if (group) group.events.push(event)
    else groups.set(key, { type: event.type, message: event.message, events: [event] })
  }
  return [...groups.values()]
}

// The 14 timeouts of the story, 12:26 to 12:32.
const ORDERS = [20391, 20393, 20394, 20397, 20398, 20402, 20403, 20406, 20409, 20411, 20413, 20415, 20417, 20418]
export const TIMEOUTS_PER_MINUTE = [2, 2, 3, 1, 2, 3, 1]

/** The same timeouts with the order number in the message, or beside it in a tag. */
export const timeouts = (isNumberInMessage: boolean): ErrorEvent[] => ORDERS.map((number) => {
  const order = `NW-${number}`
  return {
    type: 'PaymentTimeout',
    message: `No answer from payments ${isNumberInMessage ? `for ${order} ` : ''}after 5.00 s`,
    order,
  }
})

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** «14 groups, 1 event each», «1 group, 14 events». */
export function groupSummary(groups: ErrorGroup[]): string {
  const events = groups[0]?.events.length ?? 0
  return `${count(groups.length, 'group')}, ${count(events, 'event')}${groups.length > 1 ? ' each' : ''}`
}
