<script setup lang="ts">
import { sponsors } from '~/data/sponsors'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import SponsorCard from '~/components/sections/SponsorsSection/SponsorCard.vue'
import PatreonIcon from '~/components/icons/PatreonIcon.vue'

definePageMeta({ layout: 'landing' })

const { t } = useI18n()
const { trackEvent } = useGtag()
const { patreonUrl, sponsorEmail } = useRuntimeConfig().public

useSeoMeta({
  title: () => t('seo.sponsors.title'),
  description: () => t('seo.sponsors.description'),
  ogTitle: () => t('seo.sponsors.ogTitle'),
  ogDescription: () => t('seo.sponsors.ogDescription'),
})
useSharePicture(() => t('seo.sponsors.ogTitle'))

const hasSponsors = computed(() => sponsors.length > 0)

const individualPerks = [
  'Your name in the FUNDING.yml',
  'Your avatar in the Sponsors section',
  'Our eternal gratitude',
]

const companyPerks = [
  'Your logo on buggregator.dev homepage',
  'Your logo in the GitHub README',
  'Your logo in the docs header',
  'A thank-you post on our socials',
]
</script>

<template>
  <FeaturePage page="sponsors">
    <section class="sponsors-hero">
      <div class="sponsors-hero__wrap">
        <h1>{{ t('sponsors.page.title') }}</h1>
        <p>{{ t('sponsors.page.subheadline') }}</p>
        <a :href="patreonUrl as string" target="_blank" rel="noopener" class="site-button" @click="trackEvent('cta_click', { cta_location: 'sponsors_hero', cta_text: 'patreon' })">
          <PatreonIcon />{{ t('sponsors.page.ctaPatreon') }}
        </a>
      </div>
    </section>

    <FeatureSection :title="t('sponsors.page.why.title')">
      <dl class="sponsors-why">
        <div v-for="key in ['free', 'recognition', 'oss']" :key="key">
          <dt>{{ t(`sponsors.page.why.${key}.title`) }}</dt>
          <dd>{{ t(`sponsors.page.why.${key}.body`) }}</dd>
        </div>
      </dl>
    </FeatureSection>

    <FeatureSection :title="hasSponsors ? t('sponsors.page.currentSponsors') : t('sponsors.page.noSponsors')">
      <div v-if="hasSponsors" class="sponsors-now">
        <SponsorCard v-for="s in sponsors" :key="s.id" :sponsor="s" :tier="s.tier" />
      </div>
      <div class="sponsors-tiers">
        <div class="sponsors-tier">
          <h3>{{ t('sponsors.page.tiers.individual.label') }}</h3>
          <p>{{ t('sponsors.page.tiers.individual.via') }} · {{ t('sponsors.page.tiers.individual.from') }}</p>
          <ul><li v-for="perk in individualPerks" :key="perk"><FeatureIcon name="check" />{{ perk }}</li></ul>
          <SiteLink :href="patreonUrl as string">{{ t('sponsors.page.tiers.individual.cta') }}</SiteLink>
        </div>
        <div class="sponsors-tier">
          <h3>{{ t('sponsors.page.tiers.company.label') }}</h3>
          <p>{{ t('sponsors.page.tiers.company.via') }} · {{ t('sponsors.page.tiers.company.from') }}</p>
          <ul><li v-for="perk in companyPerks" :key="perk"><FeatureIcon name="check" />{{ perk }}</li></ul>
          <a :href="`mailto:${sponsorEmail}`" class="site-link">{{ t('sponsors.page.tiers.company.cta') }} {{ sponsorEmail }}</a>
        </div>
      </div>
    </FeatureSection>

    <FeatureSection :title="t('sponsors.page.contact.title')" :lead="t('sponsors.page.contact.body')">
      <div class="sponsors-contact">
        <a :href="`mailto:${sponsorEmail}`" class="site-button site-button--second">{{ sponsorEmail }}</a>
        <span>{{ t('sponsors.page.contact.or') }}</span>
        <SiteLink :href="patreonUrl as string">patreon.com/butschster</SiteLink>
      </div>
    </FeatureSection>
  </FeaturePage>
</template>

<style scoped>
.sponsors-hero {
  padding: var(--feature-hero-top) 0 88px;
}

.sponsors-hero__wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.sponsors-hero h1 {
  max-width: 13em;
  font-size: 60px;
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

.sponsors-hero p {
  max-width: 36em;
  margin: 20px 0 30px;
  font-size: 20px;
  line-height: 1.5;
  text-wrap: pretty;
  color: var(--text-2);
}

.sponsors-why {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px 40px;
  margin: 0;
}

.sponsors-why > div {
  padding-top: 18px;
  border-top: 1px solid var(--line-strong);
}

.sponsors-why dt {
  font-size: 23px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.sponsors-why dd {
  margin: 10px 0 0;
  color: var(--text-2);
}

.sponsors-now {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 40px;
}

.sponsors-tiers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.sponsors-tier {
  padding: 28px 30px;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.sponsors-tier h3 {
  font-size: 26px;
  font-weight: 700;
}

.sponsors-tier p {
  margin-top: 6px;
  color: var(--text-2);
}

.sponsors-tier ul {
  display: grid;
  gap: 10px;
  margin: 22px 0 18px;
  padding: 0;
  list-style: none;
}

.sponsors-tier li {
  --icon-size: 20px;

  display: flex;
  gap: 10px;
  align-items: center;
}

.sponsors-tier li .feature-icon {
  color: var(--ok);
}

.sponsors-contact {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 20px;
  align-items: center;
  color: var(--text-2);
}

@media (max-width: 899px) {
  .sponsors-why,
  .sponsors-tiers {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .sponsors-hero {
    padding-bottom: 60px;
  }

  .sponsors-hero__wrap {
    padding: 0 16px;
  }

  .sponsors-hero h1 {
    font-size: 40px;
  }

  .sponsors-tier {
    padding: 22px 18px;
  }
}
</style>
