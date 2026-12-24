import { outlineIcon } from '~/data/feature-icons'

// Icons only the CSP page has (Tabler, as in feature-icons.ts).
export const CSP_ICONS = {
  'blocked': outlineIcon('M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M5.7 5.7l12.6 12.6'),
  'times': outlineIcon('M18 6l-12 12', 'M6 6l12 12'),
  'shield-check': outlineIcon('M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06', 'M15 19l2 2l4 -4'),
  'credit-card': outlineIcon('M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z', 'M3 10l18 0', 'M7 15l.01 0', 'M11 15l2 0'),
  'eye-off': outlineIcon('M10.585 10.587a2 2 0 0 0 2.829 2.828', 'M16.681 16.673a8.717 8.717 0 0 1 -4.681 1.327c-3.6 0 -6.6 -2 -9 -6c1.272 -2.12 2.712 -3.678 4.32 -4.674m2.86 -1.146a9.055 9.055 0 0 1 1.82 -.18c3.6 0 6.6 2 9 6c-.666 1.11 -1.379 2.067 -2.138 2.87', 'M3 3l18 18'),
} as const
