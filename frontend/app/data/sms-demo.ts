import type { NoteCuts } from '../shared/lib/sms/phone.ts'

// The made-up shop «Northwind» of /features/sms: its texts, the other SMS on
// the drawn phone and the providers.

export const SMS_SENDER = 'Northwind'
export const SMS_MAX_LENGTH = 640

export type SmsSampleId = 'code' | 'quote' | 'template' | 'recipient'

export type SmsSample = {
  id: SmsSampleId
  label: string
  text: string
  // The request has no `To`: Twilio refuses it.
  noRecipient?: boolean
}

export const SMS_SAMPLES: SmsSample[] = [
  { id: 'code', label: 'Login code', text: 'Welcome back to Northwind! Someone is signing in to your account from a new device. If this is you, enter the code 482913 at https://northwind.example/login' },
  { id: 'quote', label: 'Curly quote', text: 'Thanks for shopping with Northwind! It’s time to rate your last order: https://northwind.example/r/20418 Your opinion helps other customers choose.' },
  { id: 'template', label: 'Broken template', text: 'Hi {{ name }}, your order is confirmed. Track it: http://northwind.example/t/20418' },
  { id: 'recipient', label: 'No recipient', text: 'Your courier is 10 minutes away.', noRecipient: true },
]

// What the browser measures for the first sample. The server renders with it,
// so nothing changes on the page when the real measuring is done.
export const FIRST_SAMPLE_CUTS: NoteCuts = { ios: 56, android: 37 }

export const CODE_LAST = SMS_SAMPLES[0]!.text
export const CODE_FIRST = '482913 is your Northwind code. Someone is signing in to your account from a new device. If this is you, enter it at https://northwind.example/login'

export type ListRow = { from: string, letter?: string, text: string, time: string }

export const OTHER_SMS: ListRow[] = [
  { from: '+15550001111', text: 'Table for 2 booked, Friday 19:30. Reply C to cancel.', time: '11:20' },
  { from: 'City Library', letter: 'C', text: 'The book you asked for is on the shelf until Monday.', time: 'Wed' },
  { from: 'Dr. Amari', letter: 'D', text: 'Your visit is on 7 January at 9:15.', time: 'Tue' },
]

export const EARLIER_SMS = 'Your parcel NW-20418 has arrived. Pick it up at 12 Mill Lane by Sunday.'

// modules/sms/gateways.go of the server, 2.23.0, without the generic fallback.
export const SMS_PROVIDERS = [
  'Twilio', 'Vonage', 'Plivo', 'Sinch', 'Infobip', 'MessageBird', 'Telnyx', 'Bandwidth', 'Brevo', 'Termii', 'Clickatell',
  'MessageMedia', 'Lox24', 'Unifonic', 'Yunpian', 'Octopush', 'GatewayApi', 'SevenIo', 'SmsFactor', 'Redlink', 'OvhCloud',
  'Smsc', '46elks', 'Mobyt', 'Smsapi', 'Sendberry', 'TurboSms', 'SimpleTextin', 'Isendpro', 'RingCentral', 'ClickSend',
  'SMS.ru', 'SMS Aero', 'Devino', 'IQSms', 'MTS', 'Beeline', 'Megafon', 'smsmode', 'Primotexto', 'SMSBiuras', 'AllMySMS',
]
