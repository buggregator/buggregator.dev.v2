import type { FeatureId } from './features'

// The picture behind the first screen of a page: one line per page, the files
// are public/brand/pages/<page>.svg and <page>-phone.svg, drawn 2560 and 760 px
// wide and centred. A page without a line has none.
export type PagePicture = {
  // The ground of the first screen, dark without it. A demo in it stays dark.
  tone?: 'blue' | 'light'
  // Beetles of the picture can be clicked. Not for a file that moves by itself.
  isAlive?: boolean
  // Where they fly to, away from the text.
  away?: 'left' | 'right' | ''
  // Ends softly above the content, for a strip at the top.
  isFading?: boolean
  // No picture on a phone.
  isWideOnly?: boolean
}

export type PageId = FeatureId | 'tips' | 'sponsors'

export const PAGE_PICTURES: Partial<Record<PageId, PagePicture>> = {}
