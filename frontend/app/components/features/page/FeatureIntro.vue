<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import RichLine from '~/components/features/page/RichLine.vue'
import { FEATURE_LINES } from '~/data/feature-lines'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// The words of a feature page's hero: menu icon and name, h1, the line
// that says what Buggregator is, one paragraph and two buttons, the same on
// every page: Setup, then the video guide or, until the page has one, the real
// screens (its block has the id `screen`).
// A longer h1: the parent sets `--title-width` (15em by default).
const props = defineProps<{
  feature: FeatureId
  title: string
  // Goes on from the page's line (FEATURE_LINES), which names Buggregator.
  text: string
  // `row`: one wide block over the demo, `stack`: a column beside it.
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
      <p class="feature-intro__line"><RichLine :text="FEATURE_LINES[feature]" /></p>
      <p class="feature-intro__text">{{ text }}</p>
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
/* Beside the words the pointer reaches the picture of the page. */
.feature-intro {
  pointer-events: none;
}

.feature-intro > * > * {
  pointer-events: auto;
}

.feature-intro__name {
  --icon-size: 24px;

  display: flex;
  align-items: center;
  gap: 10px;
  width: fit-content;
  font-size: 17px;
  font-weight: 500;
  color: var(--text-2);
}

.feature-intro__title {
  max-width: var(--title-width, 15em);
  margin: 20px 0 var(--intro-title-gap, 20px);
  font-size: 50px;
  font-weight: 700;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

.feature-intro__line,
.feature-intro__text {
  max-width: 40em;
  font-size: 18.5px;
  line-height: 1.55;
  text-wrap: pretty;
  color: var(--text-2);
}

.feature-intro__line {
  margin-bottom: 8px;
  color: var(--text);
}

.feature-intro__line :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.92em;
  font-variant-ligatures: none;
  color: var(--code-text);
}

.feature-intro__actions {
  display: flex;
  gap: 12px;
  margin-top: 26px;
}

.feature-intro--row .feature-intro__text {
  max-width: 34em;
}

@media (max-width: 767px) {
  .feature-intro__title {
    font-size: 40px;
  }

  .feature-intro__actions .site-button {
    flex: 1;
    padding: 0 10px;
  }
}
</style>
