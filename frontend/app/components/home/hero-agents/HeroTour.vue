<script setup lang="ts">
import HeroTourVideo from '~/components/sections/HeroSection/HeroTourVideo.vue'
import TourScreen from '~/components/home/TourScreen.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'

// The tour video of the first screen: a link, or the whole window (`isWindow`).
defineProps<{ isWindow?: boolean }>()
const { t } = useI18n()
const { trackEvent } = useGtag()
const tour = ref<InstanceType<typeof HeroTourVideo> | null>(null)
const length = videoLength(VIDEOS[HOME_VIDEO]!.seconds)
function watchTour() {
  trackEvent('cta_click', { cta_location: 'hero', cta_text: 'watch_tour' })
  tour.value?.open()
}
</script>

<template>
  <TourScreen
    v-if="isWindow"
    :title="t('hero.tour')"
    :length="length"
    src="/features/home/feed-agent.webp"
    alt="The feed of Buggregator: an error, an SMS and two mails of one shop"
    is-eager
    @play="watchTour()"
  />
  <button v-else type="button" class="link" @click="watchTour()"><FeatureIcon name="play" />{{ t('hero.tour') }}, {{ length }}</button>
  <HeroTourVideo ref="tour" />
</template>
