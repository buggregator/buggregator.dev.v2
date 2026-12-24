<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// «Goes well with»: four other feature pages, each with a few words on why.
defineProps<{ links: Array<{ feature: FeatureId, text: string }> }>()
</script>

<template>
  <FeatureSection title="Goes well with" tone="mid">
    <ul class="feature-related">
      <li v-for="{ feature, text } in links" :key="feature">
        <NuxtLink :to="FEATURE_PAGES[feature].to" class="feature-related__link">
          <FeatureIcon :name="FEATURE_PAGES[feature].icon" />
          <span>{{ FEATURE_PAGES[feature].label }}<span class="feature-related__text">{{ text }}</span></span>
        </NuxtLink>
      </li>
    </ul>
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
