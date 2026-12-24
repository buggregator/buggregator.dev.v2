<script setup lang="ts">
// One section of a feature page: ground, width, heading and the short text
// under it. The ground follows the place on the page: every second block is
// lighter, so two neighbours always have an edge. A longer title: set
// `--title-width` on it (22em by default).
defineProps<{
  title: string
  // Plain text; the slot `lead` takes one with code in it.
  lead?: string
  // A short line above the heading.
  eyebrow?: string
  // Only for a page with an order of its own (home): a fixed ground.
  tone?: 'deep' | 'mid'
  // Max width of the content, 1280 by default.
  width?: number
  // The heading on the left, the content on the right; the slot `aside` is
  // under the heading, `below` takes the whole width under both.
  split?: boolean
}>()

const headingId = useId()
</script>

<template>
  <section class="feature-section" :class="tone && `feature-section--${tone}`" :aria-labelledby="headingId">
    <div class="feature-section__wrap" :style="width ? { maxWidth: `${width}px` } : undefined">
      <div :class="{ 'feature-section__split': split }">
        <div>
          <p v-if="eyebrow" class="feature-section__eyebrow">{{ eyebrow }}</p>
          <h2 :id="headingId" class="feature-section__title">{{ title }}</h2>
          <p v-if="lead || $slots.lead" class="feature-section__lead"><slot name="lead">{{ lead }}</slot></p>
          <slot name="aside" />
        </div>
        <div class="feature-section__body">
          <slot />
        </div>
      </div>
      <slot name="below" />
    </div>
  </section>
</template>

<style scoped>
.feature-section {
  --section-ground: theme('colors.landing-deepest');

  padding: 88px 0;
  scroll-margin-top: 64px;
  font-family: "DM Sans", sans-serif;
  color: theme('colors.on-dark.primary');
  background: var(--section-ground);
}

/* The hero is the first child of the page, so the even ones are lighter. */
.feature-section:nth-child(even):not(.feature-section--deep),
.feature-section--mid {
  --section-ground: theme('colors.landing-base');
}

.feature-section__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.feature-section__eyebrow {
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  color: theme('colors.accent.DEFAULT');
}

.feature-section__title {
  max-width: var(--title-width, 22em);
  font-size: 44px;
  font-weight: 700;
  line-height: 1.06;
}

.feature-section__lead {
  max-width: 40em;
  margin-top: 18px;
  font-size: 19px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.feature-section__lead :slotted(code) {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  font-weight: 500;
}

.feature-section__body {
  margin-top: 40px;
}

@media (min-width: 900px) {
  .feature-section__split {
    display: grid;
    grid-template-columns: var(--split-columns, minmax(0, 1fr) minmax(0, 1fr));
    gap: 40px;
    align-items: start;
  }

  .feature-section__split .feature-section__title {
    font-size: 38px;
  }

  .feature-section__split .feature-section__body {
    margin-top: 0;
  }
}

@media (max-width: 767px) {
  .feature-section {
    padding: 56px 0;
  }

  .feature-section__wrap {
    padding: 0 16px;
  }

  .feature-section__title {
    font-size: 32px;
  }
}
</style>
