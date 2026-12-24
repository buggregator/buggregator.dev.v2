<script setup lang="ts">
const { t } = useI18n()
const { trackEvent } = useGtag()

const UTM = 'utm_source=buggregator.dev&utm_medium=referral&utm_campaign=built-with-harnsy'
const siteUrl = (content: string) => `https://harnsy.dev/?${UTM}&utm_content=${content}`
const OPERATOR_URL = `https://hr.harnsy.dev/harnsy/buggregator-operator?${UTM}&utm_content=hire-operator`
const track = (text: string) => trackEvent('cta_click', { cta_location: 'harnsy', cta_text: text })
</script>

<template>
  <aside id="harnsy" class="harnsy-card" aria-labelledby="harnsy-title">
    <a :href="siteUrl('section-badge')" target="_blank" rel="noopener" class="harnsy-card__badge" @click="track('harnsy_badge')">
      <img src="/brand/built-with-harnsy-dark.svg" alt="Built with harnsy" width="142" height="28" loading="lazy">
    </a>
    <h3 id="harnsy-title">{{ t('home.harnsy.title') }}</h3>
    <p>{{ t('home.harnsy.text') }}</p>
    <a :href="siteUrl('section-cta')" target="_blank" rel="noopener" class="home-link" @click="track('harnsy_site')">{{ t('home.harnsy.cta') }}</a>
    <a :href="OPERATOR_URL" target="_blank" rel="noopener" class="home-link" @click="track('hire_operator')">{{ t('home.harnsy.operator') }}</a>
  </aside>
</template>

<style scoped>
.harnsy-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 24px 28px;
  border: 1px solid var(--border-default);
  border-radius: 16px;
  background: var(--bg-base);
}

.harnsy-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: 999px;
}

.harnsy-card h3 {
  margin: 10px 0 8px;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.3;
}

.harnsy-card p {
  margin-bottom: 8px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-on-dark-secondary);
}
</style>
