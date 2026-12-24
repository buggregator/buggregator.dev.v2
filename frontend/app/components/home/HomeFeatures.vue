<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeaturePicture from '~/components/home/FeaturePicture.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { HOME_FEATURE_GROUPS, homeFeature } from '~/data/home-features'

// Every feature under six questions. A card is a link once its page exists.
const { t } = useI18n()
const groups = HOME_FEATURE_GROUPS.map(g => ({ id: g.id, features: g.features.map(homeFeature) }))
const count = groups.reduce((sum, g) => sum + g.features.length, 0)
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <FeatureSection id="features" tone="deep" :title="t('home.features.title')" :lead="t('home.features.lead', { count })">
    <div v-for="g in groups" :key="g.id" class="home-features__group">
      <h3>{{ t(`home.features.groups.${g.id}`) }}</h3>
      <div class="home-features__row" :style="{ '--n': g.features.length }">
        <component :is="f.to ? NuxtLink : 'div'" v-for="f in g.features" :key="f.id" :to="f.to" class="home-features__card">
          <FeaturePicture :feature="f.id" />
          <b><FeatureIcon :name="f.icon" />{{ f.label }}</b>
          <span>{{ t(`home.features.items.${f.id}`) }}</span>
        </component>
      </div>
    </div>
  </FeatureSection>
</template>

<style scoped>
.home-features__group {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 28px;
  padding: 24px 0;
  border-top: 1px solid var(--border-subtle);
}

.home-features__group h3 {
  padding-top: 4px;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
}

.home-features__row {
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  gap: 12px;
}

.home-features__card {
  --icon-size: 18px;

  display: flex;
  overflow: hidden;
  flex-direction: column;
  padding-bottom: 14px;
  border: 1px solid var(--border-default);
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--text-on-dark-secondary);
  background: var(--bg-surface);
  text-decoration: none;
  transition: border-color 0.15s, background-color 0.15s;
}

a.home-features__card:hover {
  border-color: var(--home-line);
  background: var(--bg-elevated);
}

.home-features__card > b {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 14px 3px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  color: #fff;
}

.home-features__card > b .feature-icon {
  color: var(--accent-blue);
}

.home-features__card > span {
  padding: 0 14px;
}

@media (max-width: 1199px) {
  .home-features__group {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}

@media (max-width: 1023px) {
  .home-features__row {
    grid-template-columns: repeat(min(var(--n), 3), minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .home-features__group {
    padding: 20px 0;
  }

  .home-features__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .home-features__card:last-child:nth-child(odd) {
    grid-column: 1 / 3;
  }

  .home-features__card > b {
    gap: 7px;
    padding: 11px 12px 3px;
    font-size: 14.5px;
  }

  .home-features__card > span {
    padding: 0 12px;
  }
}
</style>
