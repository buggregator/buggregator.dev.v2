<script setup lang="ts">
import SiteLink from '~/components/ui/SiteLink.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'
import { videoTipsFor } from '~/data/feature-videos'

// The long videos about a feature: each one lives in its tip (#13617).
const props = defineProps<{ feature: FeatureId }>()
const links = videoTipsFor(FEATURE_PAGES[props.feature].to)
</script>

<template>
  <ul v-if="links.length" class="video-tips">
    <li v-for="link in links" :key="link.to">
      <SiteLink :to="link.to">{{ link.text }}</SiteLink>
    </li>
  </ul>
</template>

<style scoped>
.video-tips {
  display: grid;
  gap: 10px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}
</style>
