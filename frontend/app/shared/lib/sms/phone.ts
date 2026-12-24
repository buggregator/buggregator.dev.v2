import type { SmsFacts } from './sms-facts.ts'

// The two drawn phones of the SMS page, sizes from the app (frontend master,
// src/entities/sms/lib/phone.ts). Each is laid out at its natural width and
// scaled as a whole, so lines break the same at any size on the page.

export type PhoneOs = 'ios' | 'android'
export type PhoneTheme = 'light' | 'dark'
export type NotificationState = 'locked' | 'short' | 'full'

export type PhoneLook = {
  name: string
  width: number
  height: number
  // The width a notification has on the screen.
  noteWidth: number
  // Lines of text before «…» in a short notification and in the list.
  shortLines: number
}

export const PHONES: Record<PhoneOs, PhoneLook> = {
  ios: { name: 'iPhone', width: 390, height: 650, noteWidth: 350, shortLines: 2 },
  android: { name: 'Android', width: 412, height: 687, noteWidth: 372, shortLines: 1 },
}

export const PHONE_SYSTEMS = Object.keys(PHONES) as PhoneOs[]

/** Lines of an opened notification. */
export const FULL_LINES = 14

// How many characters a short notification of each phone shows; a phone is
// absent while it is not measured.
export type NoteCuts = Partial<Record<PhoneOs, number>>

/** What a locked phone shows instead of the text; null: the text itself. */
export const lockedText = (os: PhoneOs, { code }: SmsFacts): string | null => {
  if (os === 'ios') return 'Text Message'
  return code ? 'Sensitive notification content hidden' : null
}
