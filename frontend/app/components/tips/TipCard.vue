<script setup lang="ts">
import { formatTipDate, type TipSummary } from '~/composables/useTips'

// One tip in a list: the whole card is the link (title holds it, the rest is text).
defineProps<{
  tip: TipSummary
  headingLevel?: 'h2' | 'h3'
}>()
</script>

<template>
  <article class="tip-card">
    <p class="tip-card__about">
      <span>{{ tip.feature }}</span>
      <time :datetime="tip.published">{{ formatTipDate(tip.published) }}</time>
    </p>
    <component :is="headingLevel ?? 'h2'" class="tip-card__title">
      <NuxtLink :to="`/tips/${tip.slug}`" class="tip-card__link">{{ tip.title }}</NuxtLink>
    </component>
    <p class="tip-card__text">{{ tip.description }}</p>
  </article>
</template>

<style scoped>
.tip-card {
  position: relative;
  height: 100%;
  padding: 22px 24px 26px;
  overflow-wrap: anywhere;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.tip-card:hover {
  box-shadow: inset 0 0 0 2px var(--link);
}

.tip-card__about {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text-3);
}

.tip-card__about span {
  font-weight: 500;
  color: var(--link);
}

.tip-card__title {
  margin: 14px 0 10px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.18;
}

.tip-card__link {
  color: var(--text);
  text-decoration: none;
}

/* Stretched link: the card is clickable, one link in the tab order. */
.tip-card__link::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 14px;
}

.tip-card__link:focus-visible {
  outline: none;
}

.tip-card__link:focus-visible::after {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.tip-card__text {
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-2);
}
</style>
