<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import HeroCommand from '~/components/sections/HeroSection/HeroCommand.vue'
import HeroTourVideo from '~/components/sections/HeroSection/HeroTourVideo.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'
import { FEATURE_RELEASE } from '~/data/features'

// First screen, «Lines of code» (design #12343): the copy on the left, the
// pattern of beetles on the right, a real trace in the corner under it.
// Who and what, one line about other languages, one command with Copy, the
// tour video, other ways to install, AI setup.
const { t } = useI18n()
const { trackEvent } = useGtag()

// Docs page that walks an AI assistant through the setup.
const AGENT_SETUP_URL = 'https://docs.buggregator.dev/agent-setup.html'

// The overview video, in a dialog (HeroTourVideo, #9525).
const tour = ref<InstanceType<typeof HeroTourVideo> | null>(null)
const tourLength = videoLength(VIDEOS[HOME_VIDEO]!.seconds)
const watchTour = (location = 'hero') => {
  trackEvent('cta_click', { cta_location: location, cta_text: 'watch_tour' })
  tour.value?.open()
}
// The first tab of «See it in action» (HomeScreens) opens the same video.
defineExpose({ watchTour })
</script>

<template>
  <section class="hero home-hero" aria-labelledby="hero-title">
    <BrandPattern name="home-hero" is-alive is-eager />
    <div class="copyside">
      <a :href="FEATURE_RELEASE.url" target="_blank" rel="noopener" class="tag ver">{{ t('hero.badge.release', { version: FEATURE_RELEASE.tag }) }}</a>
      <h1 id="hero-title">{{ t('hero.headline') }} <em>{{ t('hero.headlineSub') }}</em></h1>
      <p class="lead">{{ t('hero.subheadline') }}</p>
      <p class="langs">{{ t('hero.languages') }}</p>
      <HeroCommand is-main />
      <div class="more">
        <button type="button" class="btn second" data-test="hero-tour" @click="watchTour()">
          <FeatureIcon name="play" />{{ t('hero.tour') }} <span class="cnt">{{ tourLength }}</span>
        </button>
        <a href="#how-it-works" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'other_ways' })">
          {{ t('hero.install.otherWays') }}<FeatureIcon name="chevron-down" />
        </a>
        <a :href="AGENT_SETUP_URL" target="_blank" rel="noopener" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'agent_setup' })">
          {{ t('hero.aiAgent') }}<FeatureIcon name="arrow-up-right" />
        </a>
      </div>
      <p class="trust">{{ t('hero.trustLine') }}</p>
    </div>
    <div class="win">
      <picture>
        <source media="(max-width: 760px)" srcset="/img/ui/hero-trace-390.webp">
        <img src="/img/ui/hero-trace.webp" :alt="t('hero.shotAlt')" width="1600" height="1000" decoding="async">
      </picture>
    </div>

    <HeroTourVideo ref="tour" />
  </section>
</template>
