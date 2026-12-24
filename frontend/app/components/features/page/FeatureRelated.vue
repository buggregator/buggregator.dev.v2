<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import { countTips, tipsLinkFor } from '~/data/feature-tips'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// «Goes well with»: four other feature pages, each with a few words on why,
// and a line to the tips of this page, where there are any.
defineProps<{ links: Array<{ feature: FeatureId, text: string }> }>()

const path = useRoute().path.replace(/\/+$/, '')
// Only the counts go into the page, not the list of all tips.
const { data: counts } = useFetch('/api/tips', { key: 'tip-counts', transform: countTips, default: () => ({}) })
const tips = computed(() => tipsLinkFor(path, counts.value))
</script>

<template>
  <FeatureSection title="Goes well with">
    <ul class="feature-related">
      <li v-for="{ feature, text } in links" :key="feature">
        <NuxtLink :to="FEATURE_PAGES[feature].to" class="feature-related__link">
          <FeatureIcon :name="FEATURE_PAGES[feature].icon" />
          <span>{{ FEATURE_PAGES[feature].label }}<span class="feature-related__text">{{ text }}</span></span>
        </NuxtLink>
      </li>
    </ul>
    <NuxtLink v-if="tips" :to="tips.to" class="feature-related__tips">{{ tips.text }}</NuxtLink>
  </FeatureSection>
</template>

<style scoped>
.feature-related {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.feature-related__link {
  --icon-size: 20px;

  display: flex;
  gap: 12px;
  align-items: flex-start;
  height: 100%;
  padding: 18px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
  font-weight: 500;
  line-height: 1.4;
  color: #fff;
  text-decoration: none;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.feature-related__link:hover {
  border-color: theme('colors.landing-border-hover');
  background: theme('colors.landing-elevated');
}

.feature-related__link:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.feature-related__text {
  display: block;
  margin-top: 2px;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.45;
  color: theme('colors.on-dark.secondary');
}

.feature-related__tips {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: 12px;
  font-size: 14px;
  color: theme('colors.accent.DEFAULT');
  text-decoration: none;
}

.feature-related__tips:hover {
  text-decoration: underline;
}

.feature-related__tips:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 1023px) {
  .feature-related {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .feature-related {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
