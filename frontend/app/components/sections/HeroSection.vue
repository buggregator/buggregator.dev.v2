<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import HeroCommand from '~/components/sections/HeroSection/HeroCommand.vue'
import TourScreen from '~/components/home/TourScreen.vue'
import HeroTourVideo from '~/components/sections/HeroSection/HeroTourVideo.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'
import { FEATURE_RELEASE } from '~/data/features'

// First screen, «The echo of the braces» (brand book, #12366): the beetle on top,
// one pair of braces round the words, one command with Copy, other ways to
// install, AI setup; under them a whole window of the app that starts the tour.
const { t } = useI18n()
const { trackEvent } = useGtag()

// Docs page that walks an AI assistant through the setup.
const AGENT_SETUP_URL = 'https://docs.buggregator.dev/agent-setup.html'

// The overview video, in a dialog (HeroTourVideo, #9525).
const tour = ref<InstanceType<typeof HeroTourVideo> | null>(null)
const tourLength = videoLength(VIDEOS[HOME_VIDEO]!.seconds)
const watchTour = () => {
  trackEvent('cta_click', { cta_location: 'hero', cta_text: 'watch_tour' })
  tour.value?.open()
}
</script>

<template>
  <section class="hero v-echo" aria-labelledby="hero-title">
    <BrandPattern name="home-hero" is-alive is-eager away="" />
    <div class="v-echo__words">
      <a :href="FEATURE_RELEASE.url" target="_blank" rel="noopener" class="tag ver">{{ t('hero.badge.release', { version: FEATURE_RELEASE.tag }) }}</a>
      <h1 id="hero-title">{{ t('hero.headline') }} <em>{{ t('hero.headlineSub') }}</em></h1>
      <p class="lead">{{ t('hero.subheadline') }}</p>
      <p class="langs">{{ t('hero.languages') }}</p>
      <HeroCommand is-main />
      <div class="more">
        <a href="#how-it-works" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'other_ways' })">
          {{ t('hero.install.otherWays') }}<FeatureIcon name="chevron-down" />
        </a>
        <a :href="AGENT_SETUP_URL" target="_blank" rel="noopener" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'agent_setup' })">
          {{ t('hero.aiAgent') }}<FeatureIcon name="arrow-up-right" />
        </a>
      </div>
      <p class="trust">{{ t('hero.trustLine') }}</p>
    </div>
    <TourScreen data-test="hero-tour" :title="t('hero.tour')" :length="tourLength" :alt="t('hero.shotAlt')" is-eager @play="watchTour()" />

    <HeroTourVideo ref="tour" />
  </section>
</template>
