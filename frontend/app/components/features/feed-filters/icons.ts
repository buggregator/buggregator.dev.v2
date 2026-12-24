import { outlineIcon } from '~/data/feature-icons'

// Icons only /features/feed-filters has: the app's own (frontend 1.50.0, icons.ts).
export const FEED_ICONS = {
  chevronDown: outlineIcon('M6 9l6 6l6 -6'),
  onTop: outlineIcon('M4 4h16', 'M12 8v12', 'M8 12l4 -4l4 4'),
  star: outlineIcon('M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873l-6.158 -3.245'),
  pause: outlineIcon('M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z', 'M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z'),
  trash: outlineIcon('M4 7h16', 'M10 11v6', 'M14 11v6', 'M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12', 'M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3'),
}
