<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import HeroAgentAnswer from '~/components/sections/HeroSection/HeroAgentAnswer.vue'
import HeroAgentCommand from '~/components/sections/HeroSection/HeroAgentCommand.vue'
import TourScreen from '~/components/home/TourScreen.vue'
import HeroTourVideo from '~/components/sections/HeroSection/HeroTourVideo.vue'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'
import { HERO_SHOT, MCP_CLIENTS_URL } from '~/data/home-hero'

// First screen, «One binary. One command.» (#15074) in «The echo of the braces» (brand
// book, #12366): the beetle on top, one pair of braces round the words, the
// install command, the largest thing, and the one that connects the agent; under them a whole window of the app
// that starts the tour, and what the agent read in the same window.
const { t } = useI18n()
const { trackEvent } = useGtag()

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
      <h1 id="hero-title">{{ t('hero.headline') }} <em>{{ t('hero.headlineSub') }}</em></h1>
      <p class="lead">{{ t('hero.subheadline') }}</p>
      <HeroAgentCommand />
      <a href="#one-binary" class="link figures" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'one_binary' })">{{ t('hero.figures') }}</a>
      <div class="more">
        <a href="#how-it-works" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'other_ways' })">{{ t('hero.install.otherWays') }}</a>
        <a href="#agent" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'agent_setup' })">{{ t('hero.agent.setup') }}</a>
        <a :href="MCP_CLIENTS_URL" target="_blank" rel="noopener" class="link" @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'other_agents' })">{{ t('hero.agent.others') }}</a>
      </div>
      <p class="trust">{{ t('hero.trustLine') }}</p>
    </div>
    <div class="v-echo__window">
      <TourScreen data-test="hero-tour" :src="HERO_SHOT" :title="t('hero.tour')" :length="tourLength" :alt="t('hero.shotAlt')" is-eager @play="watchTour()" />
      <HeroAgentAnswer />
    </div>

    <HeroTourVideo ref="tour" />
  </section>
</template>
