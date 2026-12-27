<script setup lang="ts">
import ArticleCard from '~/components/tips/ArticleCard.vue'
import type { TipSummary } from '~/composables/useTips'

// One tip in a list.
defineProps<{
  tip: TipSummary
  headingLevel?: 'h2' | 'h3'
}>()
</script>

<template>
  <ArticleCard
    :to="`/tips/${tip.slug}`"
    :about="tip.feature"
    :published="tip.published"
    :title="tip.title"
    :text="tip.description"
    :video-length="tip.video?.length"
    :heading-level="headingLevel"
  />
</template>
