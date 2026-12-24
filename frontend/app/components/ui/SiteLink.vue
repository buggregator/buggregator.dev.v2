<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// A link on a line of its own, with its arrow: `to` a page of the site, `href`
// another site (its arrow is drawn by site-parts.css, as on every such link).
defineProps<{ to: string, href?: undefined } | { href: string, to?: undefined }>()
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="site-link"><slot /><FeatureIcon name="arrow-right" /></NuxtLink>
  <a v-else :href="href" target="_blank" rel="noopener" class="site-link"><slot /></a>
</template>
