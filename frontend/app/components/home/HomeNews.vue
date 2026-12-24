<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import ProxyRuleDemo from '~/components/home/ProxyRuleDemo.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEATURE_RELEASE } from '~/data/features'
import { homeFeature, type HomeFeatureId } from '~/data/home-features'

// What 2.23.0 brought: the rules of the HTTP proxy to try here, five more
// features with a picture. A feature is a link once its page exists.
const { t } = useI18n()
const NuxtLink = resolveComponent('NuxtLink')

type News = { id: HomeFeatureId, image?: { src: string, width: number, height: number }, code?: string }
const NEWS: News[] = [
  { id: 'metrics', image: { src: '/features/home/metrics-crop.webp', width: 520, height: 340 } },
  { id: 'llm', image: { src: '/features/home/llm-crop.webp', width: 520, height: 340 } },
  { id: 'sms', image: { src: '/features/home/sms-crop.webp', width: 520, height: 340 } },
  { id: 'testing', code: 'GET /api/events/wait\n  ?type=sms\n  &q=482913\n200 the SMS, as JSON\n\nGET /api/assert/no-errors\n200 {"ok": true}' },
  { id: 'mcp', code: '> why did checkout fail?\n\ndebug_correlate\n  trace 7c1e4b9a…\nsmtp_get\n  Your payment did not go…' },
]
const news = NEWS.map(n => ({ ...n, feature: homeFeature(n.id) }))
</script>

<template>
  <FeatureSection id="new" tone="mid" :eyebrow="t('home.news.eyebrow')" :title="t('home.news.title')" :lead="t('home.news.lead')">
    <ProxyRuleDemo />
    <ul class="home-news">
      <li v-for="n in news" :key="n.id">
        <component :is="n.feature.to ? NuxtLink : 'div'" :to="n.feature.to" class="home-news__item">
          <span class="home-news__picture" aria-hidden="true">
            <img v-if="n.image" v-bind="n.image" alt="" loading="lazy" decoding="async">
            <span v-else class="home-news__code">{{ n.code }}</span>
          </span>
          <span class="home-news__text"><FeatureIcon :name="n.feature.icon" /><b>{{ n.feature.label }}</b>{{ t(`home.news.items.${n.id}`) }}</span>
        </component>
      </li>
    </ul>
    <p class="home-links"><a :href="FEATURE_RELEASE.url" target="_blank" rel="noopener" class="home-link">{{ t('home.news.more') }}</a></p>
  </FeatureSection>
</template>

<style scoped>
.home-news {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 24px 18px;
  margin: 32px 0 10px;
  padding: 0;
  list-style: none;
}

.home-news__item {
  display: grid;
  gap: 12px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-on-dark-secondary);
  text-decoration: none;
}

.home-news__picture {
  display: block;
  overflow: hidden;
  aspect-ratio: 26 / 17;
  border: 1px solid var(--home-line);
  border-radius: 10px;
  background: var(--app-bg);
}

a:hover .home-news__picture {
  border-color: var(--accent-blue);
}

.home-news__picture img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.home-news__code {
  display: block;
  padding: 12px 14px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre;
  color: var(--home-text);
}

.home-news__text {
  --icon-size: 20px;

  position: relative;
  padding-left: 28px;
}

.home-news__text .feature-icon {
  position: absolute;
  top: 2px;
  left: 0;
  color: var(--accent-blue);
}

.home-news__text b {
  display: block;
  margin-bottom: 3px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

a:hover .home-news__text b {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 1199px) {
  .home-news {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .home-news {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px 12px;
  }

  .home-news li:last-child {
    grid-column: 1 / 3;
  }

  .home-news li:last-child .home-news__picture {
    aspect-ratio: 26 / 11;
  }
}
</style>
