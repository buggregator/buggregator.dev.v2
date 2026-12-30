<script setup lang="ts">
import HomeHead from '~/components/home/HomeHead.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import ProxyRuleDemo from '~/components/home/ProxyRuleDemo.vue'
import { homeFeature, type HomeFeatureId } from '~/data/home-features'

// What 2.23.0 brought: the rules of the HTTP proxy to try here, five more
// features with a picture.
const { t } = useI18n()
const RELEASE_URL = 'https://github.com/buggregator/server/releases/tag/v2.23.0'

type News = { id: HomeFeatureId, image?: { src: string, width: number, height: number }, code?: string }
const NEWS: News[] = [
  { id: 'metrics', image: { src: '/features/home/metrics-crop.webp', width: 520, height: 340 } },
  { id: 'llm', image: { src: '/features/home/llm-crop.webp', width: 520, height: 340 } },
  { id: 'sms', image: { src: '/features/home/sms-crop.webp', width: 520, height: 340 } },
  { id: 'testing', code: 'GET /api/events/wait\n  ?type=sms\n  &q=482913\n200 the SMS, as JSON' },
  { id: 'mcp', code: '> why did checkout fail?\ndebug_correlate\n  trace 7c1e4b9a…\nsmtp_get' },
]
const news = NEWS.map(n => ({ ...n, feature: homeFeature(n.id) }))
</script>

<template>
  <section id="new" class="sec" aria-labelledby="home-news-title">
    <HomeHead id="home-news-title" :tag="t('home.news.eyebrow')" :title="t('home.news.title')" :lead="t('home.news.lead')" />
    <ProxyRuleDemo />
    <div class="five">
      <NuxtLink v-for="n in news" :key="n.id" :to="n.feature.to" class="card">
        <div class="art" aria-hidden="true">
          <img v-if="n.image" v-bind="n.image" alt="" loading="lazy" decoding="async">
          <pre v-else>{{ n.code }}</pre>
        </div>
        <div class="in">
          <h3>{{ n.feature.label }}</h3>
          <p>{{ t(`home.news.items.${n.id}`) }}</p>
        </div>
      </NuxtLink>
    </div>
    <div class="links"><SiteLink :href="RELEASE_URL">{{ t('home.news.more') }}</SiteLink></div>
  </section>
</template>
