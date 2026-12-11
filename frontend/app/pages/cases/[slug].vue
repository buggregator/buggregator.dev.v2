<script setup lang="ts">
import FeatureSetup from '~/components/features/FeatureSetup.vue'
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
  twitterCard: 'summary',
  twitterTitle: pageTitle,
  twitterDescription: () => page.value!.description,
})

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

const installSteps = [
  {
    title: 'Start Buggregator',
    description: 'One file, installed with one command. The web UI and the API open on port 8000, SMTP listens on 1025. Prefer containers? Use the Docker tab.',
    tabs: [
      { id: 'binary', label: 'Binary', binary: true },
      {
        id: 'docker',
        label: 'Docker',
        code: '$ docker run -p 127.0.0.1:8000:8000 -p 127.0.0.1:1025:1025 ghcr.io/buggregator/server:{imageTag}',
      },
    ],
  },
]
</script>

<template>
  <div v-if="page" class="bg-section-dark">
    <article class="pt-24 lg:pt-32 pb-16 lg:pb-20">
      <div class="max-w-[760px] mx-auto px-4 sm:px-6 lg:px-8 font-sans">
        <nav aria-label="Breadcrumb" class="mb-6">
          <ol class="flex flex-wrap items-center gap-2 list-none p-0 m-0 font-mono text-xs text-on-dark-muted">
            <li><NuxtLink to="/features/email-testing" class="text-on-dark-muted hover:text-on-dark-secondary no-underline">Email testing</NuxtLink></li>
            <li aria-hidden="true">/</li>
            <li>Case</li>
          </ol>
        </nav>

        <h1 class="text-[2rem] lg:text-[2.5rem] leading-tight font-bold text-white tracking-tight mb-6 text-balance">{{ page.title }}</h1>

        <TipProse :html="page.leadHtml" lead />

        <nav v-if="page.sections.length > 2" aria-labelledby="case-contents" class="case-toc">
          <h2 id="case-contents" class="case-toc__title">On this page</h2>
          <ol class="case-toc__list">
            <li v-for="s in page.sections" :key="s.id"><a :href="`#${s.id}`">{{ s.title }}</a></li>
          </ol>
        </nav>

        <section v-for="s in page.sections" :id="s.id" :key="s.id" class="case-section mt-12">
          <h2 class="text-2xl font-bold text-white tracking-tight mb-5">{{ s.title }}</h2>
          <template v-for="(b, i) in s.blocks" :key="i">
            <TipProse v-if="b.kind === 'html'" :html="b.html" />
            <CaseCodeTabs v-else :group="b.group" :tabs="b.tabs" class="mt-4" />
          </template>
        </section>

        <div v-if="page.docs" class="mt-10 pt-6 border-t border-landing-border-subtle text-sm text-on-dark-secondary">
          Docs:
          <a :href="page.docs" target="_blank" rel="noopener" class="text-accent no-underline hover:underline break-all">{{ page.docs.replace(/^https?:\/\//, '') }}</a>
        </div>

        <section v-if="page.related.length" class="mt-12" aria-labelledby="related-tips">
          <h2 id="related-tips" class="text-xl font-bold text-white mb-4">Related tips</h2>
          <ul class="grid gap-4 sm:grid-cols-2 list-none p-0 m-0">
            <li v-for="r in page.related" :key="r.slug">
              <TipCard :tip="r" heading-level="h3" />
            </li>
          </ul>
        </section>

        <p class="mt-10 font-mono text-xs text-on-dark-muted">
          Checked on <time :datetime="page.checked.date">{{ formatTipDate(page.checked.date) }}</time> with Buggregator {{ page.checked.version }}
        </p>
      </div>
    </article>

    <FeatureSetup :steps="installSteps" />
  </div>
</template>

<style scoped>
.case-toc {
  margin-top: 32px;
  padding: 16px 20px;
  border: 1px solid theme('colors.landing-border-subtle');
  border-radius: 8px;
  background: theme('colors.landing-surface');
}

.case-toc__title {
  margin: 0 0 8px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: theme('colors.on-dark.muted');
}

.case-toc__list {
  margin: 0;
  padding-left: 20px;
  color: theme('colors.on-dark.muted');
  font-size: 15px;
  line-height: 1.9;
}

.case-toc__list a {
  color: theme('colors.on-dark.secondary');
  text-decoration: none;
}

.case-toc__list a:hover {
  color: #fff;
  text-decoration: underline;
}

.case-toc__list a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

/* In-page jumps land below the fixed navbar. */
.case-section {
  scroll-margin-top: 96px;
}
</style>
