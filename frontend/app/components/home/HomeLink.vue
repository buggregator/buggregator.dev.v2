<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// A link of the home page: `to` a page of the site, `href` another site.
defineProps<{ to: string, href?: undefined } | { href: string, to?: undefined }>()
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="link"><slot /><FeatureIcon name="arrow-right" class="ui" /></NuxtLink>
  <a v-else :href="href" target="_blank" rel="noopener" class="link"><slot /><FeatureIcon name="arrow-up-right" class="ui" /></a>
</template>
