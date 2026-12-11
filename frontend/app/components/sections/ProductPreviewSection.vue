<script setup lang="ts">
import FeatureViewer from '~/components/sections/HeroSection/FeatureViewer.vue'

// The real interface, one tab per feature, right under the hero. It sat
// inside the hero until the «Signal» hero (#9685): the owner wanted no
// screenshot on the first screen, but kept the preview itself.
const { t } = useI18n()
</script>

<template>
  <section class="preview py-16 lg:py-24 bg-section-dark" aria-labelledby="preview-title">
    <div class="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 text-center mb-8">
      <h2 id="preview-title" class="text-section font-bold text-white mb-3 font-sans">
        {{ t('realUiTabs.title') }}
      </h2>
      <p class="max-w-[620px] mx-auto text-base sm:text-[17px] text-on-dark-secondary font-sans">
        {{ t('realUiTabs.subtitle') }}
      </p>
    </div>
    <div class="preview__inner">
      <FeatureViewer class="preview__viewer" />
    </div>
  </section>
</template>

<style scoped>
.preview__inner {
  padding: 0 32px;
}

.preview__viewer {
  /* Wider than the text: all feature tabs fit in one row from 1132 px up.
     Below that the tab row scrolls. */
  --preview-w: min(1100px, calc(100vw - 32px));
  width: var(--preview-w);
  margin-left: calc((100% - var(--preview-w)) / 2);
}

@media (max-width: 639px) {
  .preview__inner {
    padding: 0 16px;
  }
}
</style>
