// What a restart leaves, by the two settings. Run on 2.23.0 in all four
// combinations (#12160).
import type { TeamIcon } from './team-icons'

export type Storage = { isDatabaseInFile: boolean, areFilesOnDisk: boolean }
export type Fate = 'live' | 'half' | 'gone'
export type Leftover = { id: string, icon: TeamIcon, title: string, text: string, fate: Fate, result: string }

const THINGS: { id: string, icon: TeamIcon, title: string, text: string }[] = [
  { id: 'events', icon: 'events', title: 'Events', text: 'Errors, mails, logs' },
  { id: 'files', icon: 'paperclip', title: 'Files in mails', text: 'invoice-20418.pdf' },
  { id: 'sessions', icon: 'user', title: 'Who is signed in', text: 'Max, Ida, Tom' },
  { id: 'settings', icon: 'sun', title: 'Personal settings', text: 'Ida’s light theme' },
  { id: 'audit', icon: 'list-check', title: 'Audit log', text: 'Who cleared what' },
]

export function afterRestart({ isDatabaseInFile, areFilesOnDisk }: Storage): Leftover[] {
  return THINGS.map((thing) => {
    if (!isDatabaseInFile) return { ...thing, fate: 'gone', result: thing.id === 'sessions' ? 'Signed out' : 'Gone' }
    if (thing.id === 'files' && !areFilesOnDisk) {
      return { ...thing, text: 'The mail still names the invoice. The file is gone.', fate: 'half', result: 'Listed, but 404' }
    }
    return { ...thing, fate: 'live', result: 'Still there' }
  })
}

export function restartNote({ isDatabaseInFile, areFilesOnDisk }: Storage): string {
  if (isDatabaseInFile) {
    return areFilesOnDisk
      ? 'Everything is where it was. The Helm chart sets both for you.'
      : 'The easy one to miss: the database has its own setting, and the files have theirs.'
  }
  return areFilesOnDisk
    ? 'The files still lie on the disk, but the events that name them are gone. Nothing is left to open, and everyone signs in again.'
    : 'With both in memory nothing is left, and everyone signs in again. That is the default: fine on a laptop, not for a team.'
}
