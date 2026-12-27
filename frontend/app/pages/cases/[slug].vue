<script setup lang="ts">
import FeatureSetupSteps from '~/components/features/page/FeatureSetupSteps.vue'
import TipCard from '~/components/tips/TipCard.vue'
import TipProse from '~/components/tips/TipProse.vue'
import CaseCodeTabs from '~/components/cases/CaseCodeTabs.vue'
import { formatTipDate } from '~/composables/useTips'
import type { Case } from '~~/server/lib/cases'
import type { TipSummary } from '~~/server/lib/tips'

// A case (#9860): a longer walk-through than a tip — the problem, what the
// API gives, runnable examples (code tabs), limits. Content: content/cases/*.md.
definePageMeta({ layout: 'landing' })
// English only, like the tips and feature pages.
defineI18nRoute(false)

type CasePage = Omit<Case, 'related'> & { related: TipSummary[] }

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: page, error } = await useFetch<CasePage>(() => `/api/cases/${slug.value}`, { key: `case-${slug.value}` })

if (error.value || !page.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: 'Case not found', fatal: true })
}

const { siteUrl } = useRuntimeConfig().public
const pageTitle = computed(() => `${page.value!.title} — Buggregator`)
const url = computed(() => `${siteUrl}/cases/${page.value!.slug}`)

useSeoMeta({
  title: pageTitle,
  description: () => page.value!.description,
  ogTitle: pageTitle,
  ogDescription: () => page.value!.description,
  ogType: 'article',
  articlePublishedTime: () => page.value!.published,
  articleModifiedTime: () => page.value!.modified,
  twitterTitle: pageTitle,
  twitterDescription: () => page.value!.description,
})
useSharePicture(pageTitle)

useHead({
  link: [{ rel: 'canonical', href: url }],
  script: [{
    type: 'application/ld+json',
    innerHTML: () => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: page.value!.title,
      description: page.value!.description,
      datePublished: page.value!.published,
      dateModified: page.value!.modified,
      wordCount: page.value!.wordCount,
      inLanguage: 'en',
      url: url.value,
      mainEntityOfPage: url.value,
      author: { '@type': 'Organization', name: 'Buggregator', url: `${siteUrl}/` },
      publisher: { '@type': 'Organization', name: 'Buggregator', url: `${siteUrl}/` },
      about: { '@type': 'SoftwareApplication', name: 'Buggregator', applicationCategory: 'DeveloperApplication' },
    }),
  }],
})
</script>

<template>
  <div v-if="page" class="article">
    <article class="article__page">
      <div class="article__wrap">
        <nav aria-label="Breadcrumb">
          <ol class="article__crumbs">
            <li><NuxtLink to="/cases">Cases</NuxtLink></li>
            <li><NuxtLink :to="page.feature.to">{{ page.feature.label }}</NuxtLink></li>
          </ol>
        </nav>

        <h1>{{ page.title }}</h1>

        <TipProse :html="page.leadHtml" lead />

        <nav v-if="page.sections.length > 2" aria-labelledby="case-contents" class="case-toc">
          <h2 id="case-contents" class="case-toc__title">On this page</h2>
          <ol class="case-toc__list">
            <li v-for="s in page.sections" :key="s.id"><a :href="`#${s.id}`">{{ s.title }}</a></li>
          </ol>
        </nav>

        <section v-for="s in page.sections" :id="s.id" :key="s.id" class="case-section">
          <h2>{{ s.title }}</h2>
          <template v-for="(b, i) in s.blocks" :key="i">
            <TipProse v-if="b.kind === 'html'" :html="b.html" />
            <CaseCodeTabs v-else :group="b.group" :tabs="b.tabs" class="mt-4" />
          </template>
        </section>

        <div v-if="page.docs" class="article__more">
          Docs:
          <a :href="page.docs" target="_blank" rel="noopener">{{ page.docs.replace(/^https?:\/\//, '') }}</a>
        </div>

        <section v-if="page.related.length" aria-labelledby="related-tips">
          <h2 id="related-tips">Related tips</h2>
          <ul class="article__related">
            <li v-for="r in page.related" :key="r.slug">
              <TipCard :tip="r" heading-level="h3" />
            </li>
          </ul>
        </section>

        <p class="article__checked">
          Checked on <time :datetime="page.checked.date">{{ formatTipDate(page.checked.date) }}</time> with Buggregator {{ page.checked.version }}
        </p>
      </div>
    </article>

    <FeatureSetupSteps
      has-platforms
      start-text="One file, installed with one command. The web UI and the API open on port 8000, SMTP listens on 1025. Prefer containers? Use the Docker tab."
      :ports="[8000, 1025]"
      :steps="[]"
      :docs="{ href: 'https://docs.buggregator.dev/getting-started.html', label: 'Full installation guide' }"
    />
  </div>
</template>

<style src="~/components/tips/article.css"></style>

<style scoped>
.case-toc {
  margin-top: 32px;
  padding: 20px 24px;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.case-toc__title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
}

.case-toc__list {
  margin: 0;
  padding-left: 22px;
  list-style: decimal;
  line-height: 1.9;
  color: var(--text-3);
}

.case-toc__list a {
  color: var(--text-2);
  text-decoration: none;
}

.case-toc__list a:hover {
  color: var(--link);
}

/* In-page jumps land below the fixed navbar. */
.case-section {
  scroll-margin-top: 96px;
}
</style>
