<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import { FEATURE_CASES } from '~/data/feature-cases'
import { countTips, tipsLinkFor } from '~/data/feature-tips'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// «Goes well with»: four other feature pages, each with a few words on why,
// and a line to the tips and to the case of this page, where there are any.
defineProps<{ links: Array<{ feature: FeatureId, text: string }> }>()

const path = useRoute().path.replace(/\/+$/, '')
// Only the counts go into the page, not the list of all tips.
const { data: counts } = useFetch('/api/tips', { key: 'tip-counts', transform: countTips, default: () => ({}) })
const tips = computed(() => tipsLinkFor(path, counts.value))
const caseLink = Object.entries(FEATURE_CASES).find(([id]) => FEATURE_PAGES[id as FeatureId].to === path)?.[1]
</script>

<template>
  <FeatureSection title="Goes well with">
    <ul class="feature-related">
      <li v-for="{ feature, text } in links" :key="feature">
        <NuxtLink :to="FEATURE_PAGES[feature].to" class="feature-related__link">
          <span class="feature-related__shell"><FeatureIcon :name="FEATURE_PAGES[feature].icon" /></span>
          <b>{{ FEATURE_PAGES[feature].label }}<FeatureIcon name="arrow-right" /></b>
          <span class="feature-related__text">{{ text }}</span>
        </NuxtLink>
      </li>
    </ul>
    <div v-if="tips || caseLink" class="feature-related__more">
      <SiteLink v-if="tips" :to="tips.to">{{ tips.text }}</SiteLink>
      <SiteLink v-if="caseLink" :to="caseLink.to">{{ caseLink.text }}</SiteLink>
    </div>
  </FeatureSection>
</template>

<style scoped>
.feature-related {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.feature-related__link {
  display: grid;
  gap: 10px;
  align-content: start;
  height: 100%;
  padding: 24px;
  border-radius: 14px;
  color: var(--text);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
  text-decoration: none;
  transition: box-shadow 150ms ease;
}

.feature-related__link:hover {
  --icon-accent: var(--accent-text);

  box-shadow: inset 0 0 0 2px var(--link);
}

.feature-related__link:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

/* The icon sits in the shape of the beetle's back. */
.feature-related__shell {
  --icon-size: 24px;

  display: grid;
  place-items: center;
  width: 52px;
  height: 54px;
  margin-bottom: 8px;
  border-radius: var(--r-shell);
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
}

.feature-related b {
  --icon-size: 20px;

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  font-size: 21px;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.feature-related b .feature-icon {
  color: var(--link);
  opacity: 0;
  transform: translateX(-6px);
  transition: opacity 180ms ease-out, transform 180ms ease-out;
}

.feature-related__link:hover b .feature-icon {
  opacity: 1;
  transform: none;
}

.feature-related__text {
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-2);
}

.feature-related__more {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
  margin-top: 18px;
}

@media (max-width: 1239px) {
  .feature-related {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 599px) {
  .feature-related {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}
</style>
