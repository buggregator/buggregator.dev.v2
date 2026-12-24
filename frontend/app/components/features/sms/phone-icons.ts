import { outlineIcon } from '~/data/feature-icons'

// Icons only the SMS page has (Tabler, as in feature-icons.ts).
export const PHONE_ICONS = {
  'sun': outlineIcon('M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', 'M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7'),
  'moon': outlineIcon('M12 3h.393a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z'),
  'user': outlineIcon('M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0', 'M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2'),
  'bluetooth': outlineIcon('M7 8l10 8l-5 4v-16l5 4l-10 8'),
  'bell': outlineIcon('M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6', 'M9 17v1a3 3 0 0 0 6 0v-1'),
  'flashlight': outlineIcon('M9 3h6v4l-1.5 3v11h-3v-11l-1.5 -3z', 'M9 6h6'),
} as const
