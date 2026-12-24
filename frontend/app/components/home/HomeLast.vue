<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import HeroCommand from '~/components/sections/HeroSection/HeroCommand.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The last block of the home page: one line of beetles, the command once more.
const { t } = useI18n()
const { exact } = useServerStars()
</script>

<template>
  <section class="sec last" aria-labelledby="home-last-title">
    <BrandPattern name="home-row" is-alive away="" />
    <h2 id="home-last-title">{{ t('closing.title') }}</h2>
    <p>{{ t('closing.sub') }}</p>
    <HeroCommand cta-location="home_last" />
    <a
      href="https://github.com/buggregator/server"
      target="_blank"
      rel="noopener"
      class="btn second"
      :aria-label="exact ? `${t('footer.star')}, ${exact}` : t('footer.star')"
    ><FeatureIcon name="star" />{{ t('footer.star') }}</a>
  </section>
</template>
