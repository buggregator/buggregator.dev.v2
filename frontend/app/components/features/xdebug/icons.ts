import { outlineIcon } from '~/data/feature-icons'

// Icons only this page has. Tabler Icons 3.61 (MIT, © Paweł Kuna,
// https://tabler.io/icons); the controls are the ones of the app.
export const XDEBUG_ICONS = {
  'step-over': outlineIcon('M4 14a8 8 0 0 1 15 -3', 'M20 5v6h-6', 'M11 19a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'),
  'step-into': outlineIcon('M12 3v12', 'M16 11l-4 4l-4 -4', 'M11 20a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'),
  'step-out': outlineIcon('M12 3v12', 'M16 7l-4 -4l-4 4', 'M11 20a1 1 0 1 0 2 0a1 1 0 1 0 -2 0'),
  'play': outlineIcon('M7 4v16l13 -8z'),
  'release': outlineIcon('M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6', 'M11 13l9 -9', 'M15 4h5v5'),
  'stop': outlineIcon('M5 7a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z'),
  'again': outlineIcon('M9 14l-4 -4l4 -4', 'M5 10h11a4 4 0 1 1 0 8h-1'),
  'lock': outlineIcon('M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z', 'M11 16a1 1 0 1 0 2 0a1 1 0 1 0 -2 0', 'M8 11v-4a4 4 0 1 1 8 0v4'),
  'mug': outlineIcon('M4.083 5h10.834a1.08 1.08 0 0 1 1.083 1.077v8.615c0 2.38 -1.94 4.308 -4.333 4.308h-4.334c-2.393 0 -4.333 -1.929 -4.333 -4.308v-8.615a1.08 1.08 0 0 1 1.083 -1.077', 'M16 8h2.5c1.38 0 2.5 1.045 2.5 2.333v2.334c0 1.288 -1.12 2.333 -2.5 2.333h-2.5'),
  'lamp': outlineIcon('M9 20h6', 'M12 20v-8', 'M5 12h14l-4 -8h-6z'),
  'candle': outlineIcon('M9 21h6v-9a1 1 0 0 0 -1 -1h-4a1 1 0 0 0 -1 1v9', 'M12 2l1.465 1.638a2 2 0 1 1 -3.015 .099l1.55 -1.737z'),
}
