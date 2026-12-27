<script setup lang="ts">
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import ArticleCard from '~/components/tips/ArticleCard.vue'
import type { CaseSummary } from '~~/server/lib/cases'

definePageMeta({ layout: 'landing' })
// English only, like the tips and feature pages.
defineI18nRoute(false)

const seoTitle = 'Debugging cases: from the report to the cause — Buggregator'
const seoDescription = 'Longer walk-throughs, one real problem each: a slow Laravel checkout, a declined card, a confirmation email in a browser test. With code you can run.'

useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
})
useSharePicture(seoTitle)

const { data: cases, error } = await useFetch<CaseSummary[]>('/api/cases', { key: 'cases', default: () => [] })
</script>

<template>
  <FeaturePage page="cases">
    <section class="cases">
      <h1>Debugging cases</h1>
      <p class="cases__lead">One real problem per page, from the report to the cause, with the code and the limits.</p>

      <p v-if="error" class="cases__note" role="alert">
        The cases could not be loaded. Reload the page to try again.
      </p>
      <ul v-else class="cases__list">
        <li v-for="c in cases" :key="c.slug">
          <ArticleCard :to="`/cases/${c.slug}`" :about="c.feature.label" :published="c.published" :title="c.title" :text="c.description" />
        </li>
      </ul>

      <p class="cases__note">
        Looking for one short answer? <NuxtLink to="/tips" class="site-link">See the tips</NuxtLink>
      </p>
    </section>
  </FeaturePage>
</template>

<style scoped>
.cases {
  max-width: 824px;
  margin: 0 auto;
  padding: 122px 32px 112px;
}

.cases h1 {
  font-size: 60px;
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

.cases__lead {
  max-width: 34em;
  margin-top: 20px;
  font-size: 20px;
  line-height: 1.5;
  text-wrap: pretty;
  color: var(--text-2);
}

.cases__list {
  display: grid;
  gap: 20px;
  margin: 48px 0 0;
  padding: 0;
  list-style: none;
}

.cases__note {
  margin-top: 32px;
  color: var(--text-2);
}

@media (max-width: 767px) {
  .cases {
    padding: 92px 16px 72px;
  }

  .cases h1 {
    font-size: 40px;
  }

  .cases__list {
    gap: 14px;
    margin-top: 32px;
  }
}
</style>
