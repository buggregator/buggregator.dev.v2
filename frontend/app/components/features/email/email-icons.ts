import { outlineIcon } from '~/data/feature-icons'

// Icons only the email page has (Tabler, as in feature-icons.ts).
export const EMAIL_ICONS = {
  back: outlineIcon('M15 6l-6 6l6 6'),
  clock: outlineIcon('M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 'M12 7v5l3 3'),
  place: outlineIcon('M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0', 'M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z'),
  user: outlineIcon('M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0', 'M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2'),
  mail: outlineIcon('M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10', 'M3 7l9 6l9 -6'),
  note: outlineIcon('M4 6h16', 'M4 12h10', 'M4 18h14'),
} as const
