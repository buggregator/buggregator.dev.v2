import { canonicalPath } from './useSiteHead.ts'

// Pages with a picture of their own beside those of features, tips and cases.
const OWN: Record<string, string> = { '/': 'home', '/tips': 'tips', '/cases': 'cases', '/sponsors': 'sponsors' }

/**
 * The file of public/og/ a chat shows for a link to this page. /ru and /es take the English one.
 * The pictures are drawn by `npm run share` (scripts/share/).
 */
export function sharePicture(path: string): string {
  const page = canonicalPath(canonicalPath(path).replace(/^\/(ru|es)(?=\/|$)/, ''))
  if (OWN[page]) return `/og/${OWN[page]}.jpg`
  return /^\/(features|tips|cases)\/[\w-]+$/.test(page) ? `/og${page}.jpg` : '/og/common.jpg'
}

/** og:image and twitter:image of the page being set up. Returns the absolute address. */
export function useSharePicture(alt: MaybeRefOrGetter<string>): string {
  const image = `${useRuntimeConfig().public.siteUrl}${sharePicture(useRoute().path)}`
  useSeoMeta({
    ogImage: image,
    ogImageType: 'image/jpeg',
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: alt,
    twitterCard: 'summary_large_image',
    twitterImage: image,
    twitterImageAlt: alt,
  })
  return image
}
