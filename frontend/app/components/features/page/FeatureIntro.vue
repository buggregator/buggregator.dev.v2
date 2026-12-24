<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// The words of a feature page's hero: menu icon and name, h1, one paragraph,
// the way to Setup and, once the page has a video, to the guide. A longer h1:
// the parent sets `--title-width` (15em by default).
const props = defineProps<{
  feature: FeatureId
  title: string
  // Plain text; the slot `text` takes one with code in it.
  text?: string
  // `row`: the buttons stand on the right of the text.
  layout?: 'stack' | 'row'
  // No video yet: the second button leads to the real screens at this anchor.
  appHref?: string
  // Its words, when «See it in the app» is not what is there.
  appLabel?: string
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
      <a href="#setup" class="feature-intro__button">Get started</a>
      <a v-if="hasVideo" href="#video" class="feature-intro__button feature-intro__button--ghost">
        <FeatureIcon name="play" />Watch the guide
      </a>
      <a v-else-if="appHref" :href="appHref" class="feature-intro__button feature-intro__button--ghost">{{ appLabel ?? 'See it in the app' }}</a>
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
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.feature-intro__title {
  max-width: var(--title-width, 15em);
  margin: var(--intro-title-margin, 16px 0 14px);
  font-size: 44px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.feature-intro__text {
  max-width: 42em;
  font-size: 17px;
  line-height: 1.6;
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
  gap: 10px;
  margin-top: 22px;
}

.feature-intro--row .feature-intro__actions {
  margin-top: 0;
}

.feature-intro__button {
  --icon-size: 20px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: theme('colors.accent.strong');
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: #fff;
  text-decoration: none;
  transition: background-color 150ms ease;
}

.feature-intro__button:hover {
  background: theme('colors.accent.strong-hover');
}

.feature-intro__button:active {
  background: #1e40af;
}

.feature-intro__button--ghost {
  border-color: theme('colors.landing-border-hover');
  background: transparent;
}

.feature-intro__button--ghost:hover,
.feature-intro__button--ghost:active {
  background: theme('colors.landing-elevated');
}

.feature-intro__button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 899px) {
  .feature-intro--row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .feature-intro__title {
    font-size: 34px;
  }

  .feature-intro__button {
    flex: 1;
    padding: 0 14px;
  }
}
</style>
