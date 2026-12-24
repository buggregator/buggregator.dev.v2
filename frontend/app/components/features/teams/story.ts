// The hero's story: Ida and Max at one server, and Eve who is not on the list.
import type { FeatureIconName } from '~/data/feature-icons'

export type PersonId = 'ida' | 'max' | 'eve'
export type Person = { name: string, about: string, initials: string, color: string }

export const PEOPLE: Record<PersonId, Person> = {
  ida: { name: 'Ida', about: 'tests the shop', initials: 'IL', color: '#0f766e' },
  max: { name: 'Max', about: 'wrote the checkout', initials: 'MW', color: '#4338ca' },
  eve: { name: 'Eve', about: 'found the address', initials: 'E', color: '#7f1d1d' },
}

export const PROJECTS = [
  { key: 'all', label: 'All' },
  { key: 'shop', label: 'Shop' },
  { key: 'payments', label: 'Payments' },
  { key: 'staging', label: 'Staging' },
] as const
export type ProjectChoice = typeof PROJECTS[number]['key']

export type FeedEvent = { id: string, icon: FeatureIconName, title: string, text: string, project: string, at: string }

const EARLIER: FeedEvent[] = [
  { id: 'failed-mail', icon: 'smtp', title: 'Your payment did not go through', text: 'to anna@example.com', project: 'staging', at: '12:32' },
  { id: 'captured', icon: 'logs', title: 'Payment captured for NW-20418', text: '84.50 EUR, provider answered in 6.17 s', project: 'payments', at: '12:32' },
  { id: 'summary', icon: 'sentry', title: 'TypeError in src/cart/Summary.ts', text: 'Cannot read properties of undefined (reading \'total\')', project: 'storefront', at: '12:27' },
  { id: 'sent-20411', icon: 'smtp', title: 'Your order NW-20411 is on its way', text: 'to leo@example.com', project: 'shop', at: '12:21' },
  { id: 'captured-20411', icon: 'logs', title: 'Payment captured for NW-20411', text: '31.00 EUR, provider answered in 0.65 s', project: 'payments', at: '12:18' },
]
const FAILURE: FeedEvent = { id: 'timeout', icon: 'sentry', title: 'App\\Payment\\PaymentTimeout', text: 'No answer from payments after 5.00 s', project: 'staging', at: '12:32' }
const FIXED: FeedEvent[] = [
  { id: 'sent', icon: 'smtp', title: 'Your order NW-20418 is on its way', text: 'to anna@example.com', project: 'staging', at: '12:51' },
  { id: 'captured-again', icon: 'logs', title: 'Payment captured for NW-20418', text: '84.50 EUR, on the second try', project: 'staging', at: '12:51' },
]

export type Screen = 'feed' | 'event' | 'signIn' | 'refused'
export type Message = { from: PersonId, at: string, text: string, link?: string }
export type StoryStep = {
  label: string
  title: string
  text: string
  left: Screen
  right: Screen
  visitor: PersonId
  isFixed?: boolean
  // Ida presses «Link».
  isSharing?: boolean
  // So many rows on top of the feed have just come in.
  fresh?: number
  message?: Message
}

export const HOST = 'bugs.northwind.example'
export const EVENT_ID = '6667f1a3'
const THE_LINK: Message = { from: 'ida', at: '12:34', text: 'Checkout breaks on staging, every time: ', link: `${HOST}/sentry/event/${EVENT_ID}…` }

export const STORY: StoryStep[] = [
  { label: 'It breaks', title: 'It breaks on staging', text: 'Ida places an order. After 5.00 s the payment gives up. The error is on the shared server, not on somebody’s laptop.', left: 'feed', right: 'signIn', visitor: 'max', fresh: 1 },
  { label: 'Ida sends the link', title: 'Ida sends the link', text: 'Not a screenshot of a stack trace. The address of the error itself.', left: 'event', right: 'signIn', visitor: 'max', isSharing: true, message: THE_LINK },
  { label: 'Max signs in', title: 'Max signs in and lands on that error', text: 'He uses his work account. After the sign-in he sees the error, not a start page. Dark for him, light for her: settings belong to the person.', left: 'event', right: 'event', visitor: 'max', message: THE_LINK },
  { label: 'The fix, live', title: 'The fix arrives on both screens at once', text: 'Max deploys to staging, Ida tries again. Nobody presses reload. Choose a project in either window: each has a view of their own.', left: 'feed', right: 'feed', visitor: 'max', isFixed: true, fresh: 2, message: { from: 'max', at: '12:50', text: 'Fixed, it is on staging. Try again?' } },
  { label: 'A stranger', title: 'A stranger finds the address', text: 'Eve has a valid account at the same sign-in provider. Her address is not on the list, so this is all she sees. The refusal is in the audit log.', left: 'feed', right: 'refused', visitor: 'eve', isFixed: true },
]

// It plays by itself up to «Max signs in» and waits there.
export const LAST_PLAYED = 2
export const STEP_MS = 3200

export const feedOf = (step: StoryStep): FeedEvent[] => [...(step.isFixed ? FIXED : []), FAILURE, ...EARLIER]
export const inProject = (feed: FeedEvent[], project: ProjectChoice) => project === 'all' ? feed : feed.filter(e => e.project === project)

/** What the address line of a window says. */
export function addressOf(screen: Screen): string {
  return { feed: `${HOST}/`, event: `${HOST}/sentry/event/${EVENT_ID}…`, signIn: `${HOST}/login`, refused: `${HOST}/auth/sso/callback` }[screen]
}
