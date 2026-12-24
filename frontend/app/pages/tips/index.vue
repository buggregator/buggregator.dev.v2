<script setup lang="ts">
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import TipCard from '~/components/tips/TipCard.vue'
import TipFeatureFilter from '~/components/tips/TipFeatureFilter.vue'
import { useTipFilter, useTipList } from '~/composables/useTips'

definePageMeta({ layout: 'landing' })
// English only, like the feature pages.
defineI18nRoute(false)

// Copy: server-copywriter, #4759 (2026-11-10).
const seoTitle = 'Local debugging tips: mail, errors, logs — Buggregator'
const seoDescription = 'One task per page: catch mail, errors, dumps, logs and HTTP calls on your machine. Each tip is a short answer, the steps with code, and a docs link.'

useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogImage: 'https://buggregator.dev/buggregator.png',
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
})

const { data: tips, error } = await useTipList()
const { active, features, visible } = useTipFilter(tips)
</script>

<template>
  <FeaturePage page="tips">
    <section class="tips-hero">
      <div class="tips-wrap">
        <h1>Local debugging tips</h1>
        <p>Short how-tos, one task each: the answer first, then the steps with code you can copy, then a link to the docs.</p>
      </div>
    </section>

    <section class="tips-list" aria-labelledby="tips-list-heading">
      <div class="tips-wrap">
        <h2 id="tips-list-heading" class="sr-only">
          {{ active ? `${active} tips` : 'All tips' }}, newest first
        </h2>

        <p v-if="error" class="tips-note" role="alert">
          The tips could not be loaded. Reload the page to try again.
        </p>

        <template v-else>
          <TipFeatureFilter v-if="features.length > 1" :features="features" :active="active" />

          <p class="sr-only" aria-live="polite">{{ visible.length }} tips</p>

          <ul v-if="visible.length" class="tips-grid">
            <li v-for="tip in visible" :key="tip.slug">
              <TipCard :tip="tip" heading-level="h3" />
            </li>
          </ul>
          <p v-else class="tips-note">
            No tips here yet.
            <NuxtLink to="/tips" class="site-link">See all tips</NuxtLink>
          </p>
        </template>
      </div>
    </section>
  </FeaturePage>
</template>

<style scoped>
.tips-wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.tips-hero {
  padding: var(--feature-hero-top) 0 64px;
}

.tips-hero h1 {
  max-width: 12em;
  font-size: 60px;
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

.tips-hero p {
  max-width: 34em;
  margin-top: 20px;
  font-size: 20px;
  line-height: 1.5;
  text-wrap: pretty;
  color: var(--text-2);
}

.tips-list {
  padding: 0 0 112px;
}

.tips-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin: 32px 0 0;
  padding: 0;
  list-style: none;
}

.tips-note {
  margin-top: 32px;
  color: var(--text-2);
}

@media (max-width: 1023px) {
  .tips-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .tips-wrap {
    padding: 0 16px;
  }

  .tips-hero {
    padding-bottom: 40px;
  }

  .tips-hero h1 {
    font-size: 40px;
  }

  .tips-list {
    padding-bottom: 72px;
  }

  .tips-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}
</style>
