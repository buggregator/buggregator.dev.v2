import { outlineIcon } from '~/data/feature-icons'

// Icons only the Mock server page has (Tabler, as in feature-icons.ts).
export const MOCK_ICONS = {
  'arrow-up': outlineIcon('M12 5l0 14', 'M18 11l-6 -6', 'M6 11l6 -6'),
  'arrow-down': outlineIcon('M12 5l0 14', 'M18 13l-6 6', 'M6 13l6 6'),
} as const
