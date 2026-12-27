<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { formatTipDate } from '~/composables/useTips'

// One tip or case in a list: the whole card is the link (title holds it, the rest is text).
defineProps<{
  to: string
  // What it is about: the feature.
  about: string
  // ISO date.
  published: string
  title: string
  text: string
  // «3:49»: the page is about a video of this length.
  videoLength?: string
  headingLevel?: 'h2' | 'h3'
}>()
</script>

<template>
  <article class="article-card">
    <p class="article-card__about">
      <span class="article-card__name">{{ about }}</span>
      <span v-if="videoLength" class="article-card__video">
        <FeatureIcon name="play" /><span class="sr-only">Video, </span>{{ videoLength }}
      </span>
      <time :datetime="published">{{ formatTipDate(published) }}</time>
    </p>
    <component :is="headingLevel ?? 'h2'" class="article-card__title">
      <NuxtLink :to="to" class="article-card__link">{{ title }}</NuxtLink>
    </component>
    <p class="article-card__text">{{ text }}</p>
  </article>
</template>

<style scoped>
.article-card {
  position: relative;
  height: 100%;
  padding: 22px 24px 26px;
  overflow-wrap: anywhere;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.article-card:hover {
  box-shadow: inset 0 0 0 2px var(--link);
}

.article-card__about {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text-3);
}

.article-card__name {
  font-weight: 500;
  color: var(--link);
}

/* The play mark with the length, beside the name. */
.article-card__video {
  --icon-size: 12px;

  display: inline-flex;
  gap: 6px;
  align-items: center;
  margin-right: auto;
  font-family: var(--font-mono);
  color: var(--text-2);
}

.article-card__title {
  margin: 14px 0 10px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.18;
}

.article-card__link {
  color: var(--text);
  text-decoration: none;
}

/* Stretched link: the card is clickable, one link in the tab order. */
.article-card__link::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 14px;
}

.article-card__link:focus-visible {
  outline: none;
}

.article-card__link:focus-visible::after {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.article-card__text {
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-2);
}
</style>
