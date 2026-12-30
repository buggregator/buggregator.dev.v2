<script setup lang="ts">
import HomeHead from '~/components/home/HomeHead.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import PluginRunDemo, { type RunDemoWords } from '~/components/features/plugins/PluginRunDemo.vue'
import { FEATURE_RELEASE } from '~/data/features'
import { homeFeature } from '~/data/home-features'
import { HOME_NEWS, NEWS_PICTURE } from '~/data/home-news'

// What the release brought: a run of tests as one card to try here, five more
// features with a picture.
const { t } = useI18n()
const news = HOME_NEWS.map(n => ({ ...n, feature: homeFeature(n.id) }))
const words = computed<RunDemoWords>(() => ({
  label: t('home.news.demo.label'),
  plugin: t('home.news.demo.plugin'),
  run: t('home.news.demo.run'),
  writes: tool => t('home.news.demo.writes', { tool }),
  read: t('home.news.demo.read'),
  raw: t('home.news.demo.raw'),
  copy: { copy: t('hero.cta.copyShort'), copied: t('hero.cta.copied') },
}))
</script>

<template>
  <section id="new" class="sec" aria-labelledby="home-news-title">
    <HomeHead id="home-news-title" :tag="t('home.news.eyebrow')" :title="t('home.news.title')" :lead="t('home.news.lead')" />
    <PluginRunDemo :words="words" heading="h3" is-steady />
    <div class="links"><SiteLink :to="homeFeature('plugins').to">{{ t('home.news.about') }}</SiteLink></div>
    <div class="five">
      <NuxtLink v-for="n in news" :key="n.id" :to="n.feature.to" class="card">
        <div class="art" aria-hidden="true">
          <img :src="n.src" v-bind="NEWS_PICTURE" alt="" loading="lazy" decoding="async">
        </div>
        <div class="in">
          <h3>{{ n.feature.label }}</h3>
          <p>{{ t(`home.news.items.${n.id}`) }}</p>
        </div>
      </NuxtLink>
    </div>
    <div class="links"><SiteLink :href="FEATURE_RELEASE.url">{{ t('home.news.more') }}</SiteLink></div>
  </section>
</template>
