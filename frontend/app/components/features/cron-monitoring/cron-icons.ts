import { outlineIcon, SITE_ICONS } from '~/data/feature-icons'
import type { CronStateIcon } from '~/shared/lib/cron/night'

// Icons of this page only (Tabler, as the shared ones) and the marks of the
// statuses, those of the app.
export const PAUSE_ICON = outlineIcon('M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z', 'M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z')
export const INFO_ICON = outlineIcon('M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 9h.01', 'M11 12h1v4h1')

export const STATE_ICONS: Record<CronStateIcon, string> = {
  check: SITE_ICONS.check,
  clock: SITE_ICONS.clock,
  alert: SITE_ICONS.alert,
  failed: outlineIcon('M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M10 10l4 4m0 -4l-4 4'),
  running: outlineIcon('M12 3a9 9 0 1 0 9 9'),
  circle: outlineIcon('M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0'),
}
