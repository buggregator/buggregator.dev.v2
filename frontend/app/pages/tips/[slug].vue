<script setup lang="ts">
import FeatureSetupSteps from '~/components/features/page/FeatureSetupSteps.vue'
import TipCard from '~/components/tips/TipCard.vue'
import TipProse from '~/components/tips/TipProse.vue'
import { formatTipDate, tipFeatureKey, type TipPage } from '~/composables/useTips'

definePageMeta({ layout: 'landing' })
// English only, like the feature pages.
defineI18nRoute(false)

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: tip, error } = await useFetch<TipPage>(() => `/api/tips/${slug.value}`, { key: `tip-${slug.value}` })

// A missing tip is a real 404 (status and the site's error page), not an empty page.
if (error.value || !tip.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: 'Tip not found', fatal: true })
}

const { siteUrl } = useRuntimeConfig().public
const pageTitle = computed(() => `${tip.value!.title} — Buggregator Tips`)
// Code card drawn by `npm run tips:og` (public/og/tips/<slug>.png).
const ogImage = computed(() => `${siteUrl}/og/tips/${tip.value!.slug}.png`)

useSeoMeta({
  title: pageTitle,
  description: () => tip.value!.description,
  ogTitle: pageTitle,
  ogDescription: () => tip.value!.description,
  ogImage,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: pageTitle,
  ogType: 'article',
  articlePublishedTime: () => tip.value!.published,
  articleModifiedTime: () => tip.value!.modified,
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: () => tip.value!.description,
  twitterImage: ogImage,
})

// TechArticle, not HowTo: Google no longer shows HowTo rich results (proposal #4748 §1).
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: tip.value!.title,
      description: tip.value!.description,
      datePublished: tip.value!.published,
      dateModified: tip.value!.modified,
      wordCount: tip.value!.wordCount,
      inLanguage: 'en',
      image: ogImage.value,
      url: `${siteUrl}/tips/${tip.value!.slug}`,
      mainEntityOfPage: `${siteUrl}/tips/${tip.value!.slug}`,
      author: { '@type': 'Organization', name: 'Buggregator', url: `${siteUrl}/` },
      publisher: { '@type': 'Organization', name: 'Buggregator', url: `${siteUrl}/` },
      about: { '@type': 'SoftwareApplication', name: 'Buggregator', applicationCategory: 'DeveloperApplication' },
    }),
  }],
})
</script>

<template>
  <div v-if="tip" class="article">
    <article class="article__page">
      <div class="article__wrap">
        <nav aria-label="Breadcrumb">
          <ol class="article__crumbs">
            <li><NuxtLink to="/tips">Tips</NuxtLink></li>
            <li>
              <NuxtLink
                :to="{ path: '/tips', query: { feature: tipFeatureKey(tip.feature) } }"
              >
                {{ tip.feature }}
              </NuxtLink>
            </li>
          </ol>
        </nav>

        <h1>{{ tip.title }}</h1>

        <TipProse :html="tip.answerHtml" lead />

        <section v-for="section in tip.sections" :key="section.title">
          <h2>{{ section.title }}</h2>
          <TipProse :html="section.html" />
        </section>

        <div class="article__more">
          <p>
            Docs:
            <a :href="tip.docs" target="_blank" rel="noopener">{{ tip.docs.replace(/^https?:\/\//, '') }}</a>
          </p>
          <p v-if="tip.requires">Requires Buggregator {{ tip.requires }}+</p>
          <p v-if="tip.featurePage">
            <NuxtLink :to="tip.featurePage">More about {{ tip.feature }} in Buggregator</NuxtLink>
          </p>
        </div>

        <section v-if="tip.related.length" aria-labelledby="related-tips">
          <h2 id="related-tips">Related tips</h2>
          <ul class="article__related">
            <li v-for="r in tip.related" :key="r.slug">
              <TipCard :tip="r" heading-level="h3" />
            </li>
          </ul>
        </section>

        <p class="article__checked">
          Checked on <time :datetime="tip.checked.date">{{ formatTipDate(tip.checked.date) }}</time> with Buggregator {{ tip.checked.version }}
        </p>
      </div>
    </article>

    <FeatureSetupSteps
      has-platforms
      start-text="One file, installed with one command. The web UI opens on port 8000. Prefer containers? Use the Docker tab."
      :ports="[8000, 1025, 9912, 9913, 4317, 4318]"
      :steps="[]"
      :docs="{ href: 'https://docs.buggregator.dev/getting-started.html', label: 'Full installation guide' }"
    />
  </div>
</template>

<style src="~/components/tips/article.css"></style>
