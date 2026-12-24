<script setup lang="ts">
import { formatTipDate, tipFeatureColor, type TipSummary } from '~/composables/useTips'

// One tip in a list: the whole card is the link (title holds it, the rest is text).
defineProps<{
  tip: TipSummary
  headingLevel?: 'h2' | 'h3'
}>()
</script>

<template>
  <article class="tip-card [overflow-wrap:anywhere] relative h-full flex flex-col rounded-[14px] bg-landing-surface border border-landing-border-subtle hover:border-accent transition-colors duration-150 p-6 font-sans">
    <div class="flex items-center gap-2 mb-3 text-sm text-on-dark-muted">
      <span class="w-1.5 h-1.5 rounded-full shrink-0" :style="{ background: tipFeatureColor(tip.feature) }" />
      <span>{{ tip.feature }}</span>
      <span aria-hidden="true">·</span>
      <time :datetime="tip.published">{{ formatTipDate(tip.published) }}</time>
    </div>
    <component :is="headingLevel ?? 'h2'" class="text-xl font-bold text-on-dark-primary leading-tight mb-2">
      <NuxtLink :to="`/tips/${tip.slug}`" class="tip-card-link text-white no-underline">
        {{ tip.title }}
      </NuxtLink>
    </component>
    <p class="text-base text-on-dark-secondary leading-normal">{{ tip.description }}</p>
  </article>
</template>

<style scoped>
/* Stretched link: the card is clickable, one link in the tab order. */
.tip-card-link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 14px;
}
.tip-card-link:focus-visible {
  outline: none;
}
.tip-card-link:focus-visible::after {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}
.tip-card:hover .tip-card-link {
  color: theme('colors.accent.DEFAULT');
}
</style>
