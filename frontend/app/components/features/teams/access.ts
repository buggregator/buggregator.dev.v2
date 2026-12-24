// Who gets in after the sign-in: the rule of the server, `Allows` in
// internal/auth/access.go. tests/teams.test.ts holds it against the answers of
// that very code.
export type SignInProvider = 'google' | 'github' | 'keycloak'
export type AllowList = { domains: string[], emails: string[] }

export type Account = {
  email: string
  // The provider has confirmed the address.
  isVerified: boolean
  // Google only: the Workspace the account belongs to (the claim `hd`).
  workspace?: string
}

export type Visitor = Account & {
  id: string
  name: string
  initials: string
  color: string
  about: string
  // The same person at a provider that is not Google.
  aboutElsewhere?: string
}

export const DOMAIN = 'northwind.example'
export const GUEST_EMAIL = 'tom@studio.example'

export const VISITORS: Visitor[] = [
  { id: 'max', name: 'Max', email: 'max@northwind.example', isVerified: true, workspace: DOMAIN, initials: 'MW', color: '#4338ca', about: 'Work account' },
  { id: 'tom', name: 'Tom', email: GUEST_EMAIL, isVerified: true, initials: 'TB', color: '#0369a1', about: 'Freelancer, own address' },
  { id: 'nina', name: 'Nina', email: 'nina@northwind.example', isVerified: true, initials: 'NK', color: '#a21caf', about: 'Private Google account, made with her work address', aboutElsewhere: 'Work account' },
  { id: 'paul', name: 'Paul', email: 'paul@northwind.example', isVerified: false, workspace: DOMAIN, initials: 'PS', color: '#92400e', about: 'Never confirmed his address' },
  { id: 'eve', name: 'Eve', email: 'eve@mail.example', isVerified: true, initials: 'E', color: '#7f1d1d', about: 'Found the address of your server' },
]

const isOpen = (list: AllowList) => !list.domains.length && !list.emails.length

/** Without a list everyone the provider signs in gets in. */
export function allowed({ email, isVerified, workspace }: Account, provider: SignInProvider, list: AllowList): boolean {
  if (isOpen(list)) return true
  if (!isVerified) return false
  if (list.emails.includes(email)) return true
  const domain = provider === 'google' ? workspace : email.slice(email.lastIndexOf('@') + 1)
  return Boolean(domain) && list.domains.includes(domain!)
}

/** The line under a person: who it is and, outside, why. */
export function reason(visitor: Visitor, provider: SignInProvider, list: AllowList): string {
  const about = (provider !== 'google' && visitor.aboutElsewhere) || visitor.about
  if (isOpen(list)) return visitor.id === 'eve' ? 'Sees every event you have' : about
  if (allowed(visitor, provider, list)) return about
  if (!visitor.isVerified) return `${about}. That does not count`
  const hasListedAddress = list.domains.some(domain => visitor.email.endsWith(`@${domain}`))
  // Refused with a listed address: that happens at Google only.
  return hasListedAddress ? `${about}. Google counts the Workspace, not the address` : `${about}. Not on the list`
}

const OPEN_DOOR: Record<SignInProvider, string> = {
  google: 'With no list, anyone with a Google account gets in, unless your consent screen is set to `Internal`.',
  github: 'With no list, anyone with a GitHub account gets in. A GitHub app cannot limit that itself.',
  keycloak: 'With no list, every user of the realm gets in. Turn off `User registration` there, or anyone can make an account.',
}

export type Door = { outside: Visitor[], inside: Visitor[], isOpen: boolean, verdict: string }

export function door(provider: SignInProvider, list: AllowList): Door {
  const inside = VISITORS.filter(v => allowed(v, provider, list))
  const outside = VISITORS.filter(v => !inside.includes(v))
  const count = `${inside.length} of ${VISITORS.length} ${inside.length === 1 ? 'gets' : 'get'} in.`
  return {
    inside,
    outside,
    isOpen: isOpen(list),
    verdict: isOpen(list) ? OPEN_DOOR[provider] : `${count} The list is checked on every request: take a name off, restart, and that person is out at once.`,
  }
}
