<script setup lang="ts">
import FeatureHeroVideo from '~/components/features/FeatureHeroVideo.vue'
import VideoTipLinks from '~/components/features/page/VideoTipLinks.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// The page's video guide (app/data/feature-videos.ts). No video yet: the
// slot, for example a shot of the same screen, or nothing at all. Under the
// guide: the tips with a long video on the same subject.
const props = defineProps<{ feature: FeatureId }>()
const videos = featureVideosFor(FEATURE_PAGES[props.feature].to)
</script>

<template>
  <div v-if="videos.length" id="video" class="feature-video-block">
    <FeatureHeroVideo :videos="videos" />
    <VideoTipLinks :feature="feature" />
  </div>
  <slot v-else />
</template>

<style scoped>
.feature-video-block {
  --video-margin: 0;
  --video-width: none;

  scroll-margin-top: 88px;
}
</style>
