<script setup lang="ts">
// «Star Buggregator on GitHub» with the number of stars when the site has it.
// `place` tells the analytics where the button stood.
const props = defineProps<{ place: string }>()
const { t } = useI18n()
const { trackEvent } = useGtag()
const { short } = useServerStars()

const track = () => trackEvent('cta_click', { cta_location: props.place, cta_text: 'github_star' })
</script>

<template>
  <a href="https://github.com/buggregator/server" target="_blank" rel="noopener" class="btn second star" @click="track">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2.600 2.900 5.900 6.500.900-4.700 4.600 1.100 6.500-5.800-3.100-5.800 3.100 1.100-6.500L2.600 9.400l6.500-.900z" /></svg>
    <span>{{ t('notFound.games.star') }}<span v-if="short" class="star__count">&nbsp;· {{ short }}</span></span>
  </a>
</template>

<style scoped>
.star {
  padding-block: 8px;
  line-height: 1.25;
  white-space: normal;
}

.star svg {
  width: 20px;
  height: 20px;
  color: var(--accent);
}

.star__count {
  color: var(--text-3);
  white-space: nowrap;
}
</style>
