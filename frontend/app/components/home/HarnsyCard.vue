<script setup lang="ts">
import HomeLink from '~/components/home/HomeLink.vue'

const { t } = useI18n()
const { trackEvent } = useGtag()

const UTM = 'utm_source=buggregator.dev&utm_medium=referral&utm_campaign=built-with-harnsy'
const siteUrl = (content: string) => `https://harnsy.dev/?${UTM}&utm_content=${content}`
const OPERATOR_URL = `https://hr.harnsy.dev/harnsy/buggregator-operator?${UTM}&utm_content=hire-operator`
const track = (text: string) => trackEvent('cta_click', { cta_location: 'harnsy', cta_text: text })
</script>

<template>
  <aside id="harnsy" class="team-card" aria-labelledby="harnsy-title">
    <a :href="siteUrl('section-badge')" target="_blank" rel="noopener" @click="track('harnsy_badge')">
      <img src="/brand/built-with-harnsy-dark.svg" alt="Built with harnsy" width="142" height="28" loading="lazy">
    </a>
    <h3 id="harnsy-title">{{ t('home.harnsy.title') }}</h3>
    <p>{{ t('home.harnsy.text') }}</p>
    <HomeLink :href="siteUrl('section-cta')" @click="track('harnsy_site')">{{ t('home.harnsy.cta') }}</HomeLink>
    <HomeLink :href="OPERATOR_URL" @click="track('hire_operator')">{{ t('home.harnsy.operator') }}</HomeLink>
  </aside>
</template>
