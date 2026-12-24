import { outlineIcon } from '~/data/feature-icons'

// Icons only the CSP page has (Tabler, as in feature-icons.ts).
export const CSP_ICONS = {
  'times': outlineIcon('M18 6l-12 12', 'M6 6l12 12'),
  'shield-check': outlineIcon('M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06', 'M15 19l2 2l4 -4'),
} as const
