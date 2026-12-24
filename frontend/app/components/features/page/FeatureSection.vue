<script setup lang="ts">
// One section of a feature page: ground, width, heading and the short text
// under it. Every second section is `mid`.
defineProps<{
  title: string
  lead?: string
  // A short line above the heading.
  eyebrow?: string
  tone?: 'deep' | 'mid'
  // Max width of the content, 1280 by default.
  width?: number
}>()

const headingId = useId()
</script>

<template>
  <section class="feature-section" :class="{ 'feature-section--mid': tone === 'mid' }" :aria-labelledby="headingId">
    <div class="feature-section__wrap" :style="width ? { maxWidth: `${width}px` } : undefined">
      <p v-if="eyebrow" class="feature-section__eyebrow">{{ eyebrow }}</p>
      <h2 :id="headingId" class="feature-section__title">{{ title }}</h2>
      <p v-if="lead" class="feature-section__lead">{{ lead }}</p>
      <div class="feature-section__body">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped>
.feature-section {
  padding: 88px 0;
  scroll-margin-top: 64px;
  font-family: "DM Sans", sans-serif;
  color: #fff;
  background: theme('colors.landing-deepest');
}

.feature-section--mid {
  background: theme('colors.landing-base');
}

.feature-section__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.feature-section__eyebrow {
  margin-bottom: 12px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  color: theme('colors.accent.DEFAULT');
}

.feature-section__title {
  max-width: 22em;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
}

.feature-section__lead {
  max-width: 40em;
  margin-top: 12px;
  font-size: 17px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.feature-section__body {
  margin-top: 32px;
}

@media (max-width: 767px) {
  .feature-section {
    padding: 56px 0;
  }

  .feature-section__wrap {
    padding: 0 16px;
  }

  .feature-section__title {
    font-size: 26px;
  }
}
</style>
