<script setup lang="ts">
import FeatureSetupSteps from '~/components/features/page/FeatureSetupSteps.vue'
import TipCard from '~/components/tips/TipCard.vue'
import TipChapters from '~/components/tips/TipChapters.vue'
import TipProse from '~/components/tips/TipProse.vue'
import TipTranscript from '~/components/tips/TipTranscript.vue'
import TipVideo from '~/components/tips/TipVideo.vue'
import { formatTipDate, tipFeatureKey, type TipPage } from '~/composables/useTips'
import { startSecond, VIDEOS } from '~/data/feature-videos'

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
const image = useSharePicture(pageTitle)

useSeoMeta({
  title: pageTitle,
  description: () => tip.value!.description,
  ogTitle: pageTitle,
  ogDescription: () => tip.value!.description,
  ogType: 'article',
  articlePublishedTime: () => tip.value!.published,
  articleModifiedTime: () => tip.value!.modified,
  twitterTitle: pageTitle,
  twitterDescription: () => tip.value!.description,
})

// A tip about a video: the video first, the text after it is short (#13617).
const video = computed(() => tip.value!.video && VIDEOS[tip.value!.video.name]!)
const watchPage = computed(() => ({ title: tip.value!.title, path: `/tips/${tip.value!.slug}`, chapters: tip.value!.chapters }))
const start = computed(() => video.value ? startSecond(route.query.t, video.value.seconds) : 0)
const player = ref<InstanceType<typeof TipVideo> | null>(null)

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
      image,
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

        <TipVideo v-if="video" ref="player" :video="video" :page="watchPage" :start="start" />

        <TipProse :html="tip.answerHtml" lead />

        <TipChapters v-if="video" :chapters="tip.chapters" @pick="player?.playFrom($event)" />

        <section v-for="section in tip.sections" :key="section.title">
          <h2>{{ section.title }}</h2>
          <TipProse :html="section.html" />
        </section>

        <section v-if="video" aria-labelledby="transcript">
          <h2 id="transcript">Transcript</h2>
          <TipTranscript :chapters="tip.chapters" />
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
