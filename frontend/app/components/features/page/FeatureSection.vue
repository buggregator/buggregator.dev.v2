<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'

// One section of a feature page: ground, width, heading and the short text
// under it. The ground follows the place on the page: every second block is
// lighter, so two neighbours always have an edge. A longer title: set
// `--title-width` on it (15em by default).
defineProps<{
  title: string
  // Plain text; the slot `lead` takes one with code in it.
  lead?: string
  // A short line above the heading.
  eyebrow?: string
  // `blue`: the block with the real screens, one on a page. `deep` and `mid`
  // only for a page with an order of its own: a fixed ground.
  tone?: 'deep' | 'mid' | 'blue'
  // The heading on the left, the content on the right; the slot `aside` is
  // under the heading, `below` takes the whole width under both.
  split?: boolean
  // A drawing of the book next to the heading (public/brand/<name>-dark.svg).
  drawing?: 'connect' | 'found'
}>()

const headingId = useId()
</script>

<template>
  <section class="feature-section" :class="tone && `feature-section--${tone}`" :aria-labelledby="headingId">
    <BrandPattern v-if="tone === 'blue'" name="home-screens" is-alive />
    <div class="feature-section__wrap">
      <div :class="{ 'feature-section__split': split }">
        <div class="feature-section__head">
          <div>
            <p v-if="eyebrow" class="site-tag site-tag--link feature-section__eyebrow">{{ eyebrow }}</p>
            <h2 :id="headingId" class="feature-section__title">{{ title }}</h2>
            <p v-if="lead || $slots.lead" class="feature-section__lead"><slot name="lead">{{ lead }}</slot></p>
            <slot name="aside" />
          </div>
          <img v-if="drawing" :src="`/brand/${drawing}-dark.svg`" alt="" width="320" height="220" loading="lazy" class="feature-section__drawing">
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
  --section-ground: var(--bg);

  position: relative;
  isolation: isolate;
  padding: 112px 0;
  scroll-margin-top: 64px;
  font-family: var(--font-ui);
  color: var(--text);
  background: var(--section-ground);
}

/* The hero is the first child of the page, so the even ones are lighter. */
.feature-section:nth-child(even):not(.feature-section--deep, .feature-section--blue),
.feature-section--mid {
  --section-ground: var(--bg-soft);
}

.feature-section--blue {
  --section-ground: #174bb8;
  --bg: #174bb8;
  --bg-soft: #133680;
  --surface: #133680;
  --surface-2: #2a5fd0;
  --line: #4a78db;
  --line-strong: #93c5fd;
  --text: #fff;
  --text-2: #dce7ff;
  --text-3: #dce7ff;
  --link: #fff;
  --focus: #fff;
}

.feature-section__wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.feature-section__head {
  display: flex;
  gap: 40px;
  align-items: center;
  justify-content: space-between;
}

.feature-section__drawing {
  flex: none;
  width: 236px;
  height: auto;
  margin: -26px 20px -26px 0;
}

.feature-section__eyebrow {
  width: fit-content;
  height: 26px;
  margin-bottom: 16px;
  padding: 0 10px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.feature-section__title {
  max-width: var(--title-width, 15em);
  font-size: 50px;
  font-weight: 700;
  line-height: 1.06;
}

.feature-section__lead {
  max-width: 38em;
  margin-top: 16px;
  font-size: 20px;
  line-height: 1.5;
  text-wrap: pretty;
  color: var(--text-2);
}

.feature-section__lead :slotted(code) {
  font-family: var(--font-mono);
  font-size: 0.92em;
  font-weight: 500;
}

.feature-section__body {
  margin-top: 44px;
}

@media (min-width: 900px) {
  .feature-section__split {
    display: grid;
    grid-template-columns: var(--split-columns, minmax(0, 1fr) minmax(0, 1fr));
    gap: 56px;
    align-items: start;
  }

  .feature-section__split .feature-section__title {
    font-size: 40px;
  }

  .feature-section__split .feature-section__body {
    margin-top: 0;
  }
}

@media (max-width: 1023px) {
  .feature-section__title {
    font-size: 42px;
  }

  .feature-section__drawing {
    display: none;
  }
}

@media (max-width: 767px) {
  .feature-section {
    padding: 72px 0;
  }

  .feature-section--blue {
    padding-top: 150px;
  }

  .feature-section__wrap {
    padding: 0 16px;
  }

  .feature-section__title {
    font-size: 36px;
  }

  .feature-section__lead {
    font-size: 18px;
  }

  .feature-section__body {
    margin-top: 28px;
  }
}
</style>
