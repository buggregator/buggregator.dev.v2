<script setup lang="ts">
import HeroSection from '~/components/sections/HeroSection.vue'
import HomeCommunity from '~/components/home/HomeCommunity.vue'
import HomeEcosystem from '~/components/home/HomeEcosystem.vue'
import HomeFeatures from '~/components/home/HomeFeatures.vue'
import HomeLast from '~/components/home/HomeLast.vue'
import HomeNews from '~/components/home/HomeNews.vue'
import HomePay from '~/components/home/HomePay.vue'
import HomeReplaces from '~/components/home/HomeReplaces.vue'
import HomeScreens from '~/components/home/HomeScreens.vue'
import HomeStart from '~/components/home/HomeStart.vue'
import HomeStory from '~/components/home/HomeStory.vue'
import HomeTeam from '~/components/home/HomeTeam.vue'
import DemoSection from '~/components/sections/DemoSection.vue'
import { FIRST_SCREEN_FONTS } from '~/components/features/page/useFeatureHead'

definePageMeta({ layout: 'landing' })

const { t, locale } = useI18n()
const { siteUrl } = useRuntimeConfig().public

useSeoMeta({
  title: () => t('seo.home.title'),
  description: () => t('seo.home.description'),
  ogTitle: () => t('seo.home.ogTitle'),
  ogDescription: () => t('seo.home.ogDescription'),
  // public/og/home.jpg: drawn by scripts/home-og-image.ts.
  ogImage: `${siteUrl}/og/home.jpg`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => t('seo.home.imageAlt'),
  ogType: 'website',
  ogSiteName: 'Buggregator',
  twitterCard: 'summary_large_image',
  twitterTitle: () => t('seo.home.title'),
  twitterDescription: () => t('seo.home.twitterDescription'),
  twitterImage: `${siteUrl}/og/home.jpg`,
  twitterImageAlt: () => t('seo.home.imageAlt'),
})

// What the page shows, for search engines: no ratings or reviews (there are none).
useHead({
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify([
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Buggregator', url: `${siteUrl}/` },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Buggregator',
        url: `${siteUrl}/`,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Linux, macOS, Windows, Docker',
        description: t('hero.subheadline'),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        softwareHelp: { '@type': 'CreativeWork', url: 'https://docs.buggregator.dev/' },
        sameAs: ['https://github.com/buggregator/server'],
      },
    ]),
  }],
})
// The fonts of the first screen, so that nothing moves when they arrive.
const fonts = [...FIRST_SCREEN_FONTS, 'JetBrainsMono-Regular', ...(locale.value === 'ru' ? ['Manrope-Cyrillic'] : [])]
useHead({
  link: [...new Set(fonts)].map(name => ({ rel: 'preload', as: 'font', type: 'font/woff2', href: `/fonts/${name}.woff2`, crossorigin: 'anonymous' as const })),
})

// Without JavaScript the steps of the story stand under each other.
useHead({
  noscript: [{
    innerHTML: '<style>.home-story__panel{display:block!important;visibility:visible!important;grid-area:auto!important;margin-bottom:48px}.home-story__next{display:none!important}</style>',
  }],
})

// The demo stand is down: the section shows only when DEMO_ENABLED=true.
const { demoEnabled } = useRuntimeConfig().public

const hero = ref<InstanceType<typeof HeroSection> | null>(null)
const story = ref<InstanceType<typeof HomeStory> | null>(null)
</script>

<template>
  <!-- One failed payment leads through the page (#12114): the product in use,
       what happened, then what each tool is for, how it looks, what it
       replaces, how to start, what is new, for teams, partners, community. -->
  <div class="home b page">
    <HeroSection ref="hero" />
    <HomePay @open="story?.open($event)" />
    <HomeStory ref="story" />
    <HomeFeatures />
    <HomeScreens @tour="hero?.watchTour('home_screens')" />
    <DemoSection v-if="demoEnabled" />
    <HomeReplaces />
    <HomeStart />
    <HomeNews />
    <HomeTeam />
    <HomeEcosystem />
    <HomeCommunity />
    <HomeLast />
  </div>
</template>

<style src="~/assets/css/brand-pages.css"></style>
<style src="~/components/home/home.css"></style>
<style src="~/components/home/story/story.css"></style>
