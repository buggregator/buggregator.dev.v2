<script setup lang="ts">
import FeatureHeroVideo from '~/components/features/FeatureHeroVideo.vue'
import type { FeatureVideo, WatchPage } from '~/data/feature-videos'

// The video of a tip, the main thing of its page. `?t=25` in the address: it
// starts at that second after the click.
defineProps<{ video: FeatureVideo, page: WatchPage, start: number }>()

const player = ref<InstanceType<typeof FeatureHeroVideo> | null>(null)
defineExpose({ playFrom: (second: number) => player.value?.playFrom(second) })
</script>

<template>
  <div id="video" class="tip-video">
    <FeatureHeroVideo ref="player" :videos="[video]" :page="page" :start="start" />
  </div>
</template>

<style scoped>
.tip-video {
  --video-margin: 0;
  --video-width: none;

  margin-bottom: 32px;
}
</style>
