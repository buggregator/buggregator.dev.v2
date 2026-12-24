<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// The words of a feature page's hero: menu icon and name, h1, one paragraph
// and two buttons, the same on every page: Setup, then the video guide or,
// until the page has one, the real screens (its block has the id `screen`).
// A longer h1: the parent sets `--title-width` (15em by default).
const props = defineProps<{
  feature: FeatureId
  title: string
  // Plain text; the slot `text` takes one with code in it.
  text?: string
  // `row`: the buttons stand on the right of the text.
  layout?: 'stack' | 'row'
}>()

const page = FEATURE_PAGES[props.feature]
const hasVideo = featureVideosFor(page.to).length > 0
</script>

<template>
  <div class="feature-intro" :class="{ 'feature-intro--row': layout === 'row' }">
    <div>
      <p class="feature-intro__name"><FeatureIcon :name="page.icon" />{{ page.label }}</p>
      <h1 class="feature-intro__title">{{ title }}</h1>
      <p class="feature-intro__text"><slot name="text">{{ text }}</slot></p>
    </div>
    <div class="feature-intro__actions">
      <a href="#setup" class="site-button">Get started</a>
      <a v-if="hasVideo" href="#video" class="site-button site-button--second">
        <FeatureIcon name="play" />Watch the guide
      </a>
      <a v-else href="#screen" class="site-button site-button--second">See it in the app</a>
    </div>
  </div>
</template>

<style scoped>
.feature-intro--row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 20px 48px;
  align-items: end;
}

.feature-intro__name {
  --icon-size: 20px;

  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 16px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.feature-intro__title {
  max-width: var(--title-width, 15em);
  margin: 16px 0 var(--intro-title-gap, 14px);
  font-size: 48px;
  font-weight: 700;
  line-height: 1.04;
}

.feature-intro__text {
  max-width: 42em;
  font-size: 19px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.feature-intro__text :slotted(code) {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  font-variant-ligatures: none;
  color: theme('colors.code.text');
}

.feature-intro__actions {
  display: flex;
  gap: 14px;
  margin-top: 28px;
}

.feature-intro--row .feature-intro__actions {
  margin-top: 0;
}

@media (max-width: 899px) {
  .feature-intro--row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .feature-intro__title {
    font-size: 38px;
  }

  .feature-intro__actions .site-button {
    flex: 1;
    padding: 0 14px;
  }
}
</style>
