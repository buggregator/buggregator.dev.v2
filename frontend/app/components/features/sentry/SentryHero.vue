<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import ErrorPanel from './ErrorPanel.vue'
import ShopCheckout from './ShopCheckout.vue'
import { useCheckout } from './useCheckout'

// The hero of /features/sentry: a shop whose payment fails, and its error.
const demo = ref<HTMLElement | null>(null)
const { mugs, total, setMugs, isPaying, elapsed, crumbs, draft, error, status, pay, sendFeedback } = useCheckout(demo)
</script>

<template>
  <section class="sentry-hero">
    <div class="sentry-hero__wrap">
      <FeatureIntro
        feature="sentry"
        layout="row"
        title="The shop says “failed”. Buggregator says why"
        text="Your app keeps its Sentry SDK. The errors stay on your machine, with the line of code and the steps before it. Press Pay and see."
      />
      <div ref="demo" class="sentry-hero__demo">
        <ShopCheckout
          v-model="draft"
          :mugs="mugs"
          :total="total"
          :is-paying="isPaying"
          :is-sent="error.feedback !== ''"
          @mugs="setMugs"
          @pay="pay"
          @send="sendFeedback"
        />
        <ErrorPanel :error="error" :is-waiting="isPaying" :elapsed="elapsed" :crumbs="crumbs" />
      </div>
      <p class="sr-only" aria-live="polite">{{ status }}</p>
    </div>
  </section>
</template>

<style scoped>
.sentry-hero {
  padding: 96px 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.sentry-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.sentry-hero__demo {
  display: grid;
  grid-template-columns: 364px minmax(0, 1fr);
  gap: 20px;
  margin-top: 24px;
}

@media (max-width: 899px) {
  .sentry-hero__demo {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .sentry-hero {
    padding-top: 88px;
  }

  .sentry-hero__wrap {
    padding: 0 16px;
  }
}
</style>
