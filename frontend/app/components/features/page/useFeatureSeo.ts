import { FEATURE_PAGES, type FeatureId } from '~/data/features'

/**
 * Title, description, cards and schema.org data of a feature page: the page
 * itself (TechArticle, as on the tips) and the way to it from the home page.
 * The video adds its own VideoObject (FeatureHeroVideo).
 */
export function useFeatureSeo(feature: FeatureId, { title, description }: { title: string, description: string }) {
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
