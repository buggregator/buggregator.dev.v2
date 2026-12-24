import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// The fonts of the first screen: loaded early, so its lines do not break anew.
export const FIRST_SCREEN_FONTS = ['DMSans-Regular', 'DMSans-Medium', 'DMSans-SemiBold', 'DMSans-Bold']

/**
 * Title, description, cards, fonts and schema.org data of a feature page: the page
 * itself (TechArticle, as on the tips) and the way to it from the home page.
 * The video adds its own VideoObject (FeatureHeroVideo).
 */
export function useFeatureHead(feature: FeatureId, { title, description, fonts = [] }: {
  title: string
  description: string
  // More files of public/fonts the first screen needs, without the extension.
  fonts?: string[]
}) {
  const { siteUrl } = useRuntimeConfig().public
  const { label, to } = FEATURE_PAGES[feature]
  const url = `${siteUrl}${to}`
  const image = `${siteUrl}/buggregator.png`
  const organization = { '@type': 'Organization', 'name': 'Buggregator', 'url': `${siteUrl}/` }

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: image,
    ogType: 'article',
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
  })

  useHead({
    link: [...FIRST_SCREEN_FONTS, ...fonts].map(name => ({ rel: 'preload', as: 'font', type: 'font/woff2', href: `/fonts/${name}.woff2`, crossorigin: 'anonymous' as const })),
    script: [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          'headline': title,
          description,
          'inLanguage': 'en',
          image,
          url,
          'mainEntityOfPage': url,
          'author': organization,
          'publisher': organization,
          'about': { '@type': 'SoftwareApplication', 'name': 'Buggregator', 'applicationCategory': 'DeveloperApplication' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Buggregator', 'item': `${siteUrl}/` },
            { '@type': 'ListItem', 'position': 2, 'name': label, 'item': url },
          ],
        },
      ]),
    }],
  })
}
