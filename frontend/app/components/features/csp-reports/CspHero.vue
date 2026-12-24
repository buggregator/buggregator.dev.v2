<script setup lang="ts">
import CspCheckout from '~/components/features/csp-reports/CspCheckout.vue'
import CspPolicyEditor from '~/components/features/csp-reports/CspPolicyEditor.vue'
import CspReportList from '~/components/features/csp-reports/CspReportList.vue'
import { useCspCheckout } from '~/components/features/csp-reports/useCspCheckout'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import { CSP_STEPS, stepOf, storyOf } from '~/data/csp-demo'

// The hero of /features/csp-reports: a policy the visitor writes, the checkout
// it breaks and the reports it brings.
const { policy, verdict, setMode, type, goTo, allow } = useCspCheckout()
const step = computed(() => stepOf(verdict.value))
</script>

<template>
  <section class="csp-hero">
    <div class="csp-hero__wrap">
      <FeatureIntro
        feature="csp"
        layout="row"
        title="Your policy can break the checkout. See it before a customer does."
        text="A Content Security Policy tells the browser what a page may load. What it blocks, the browser reports. Send the reports to Buggregator and fix the policy while you write it."
      />
      <div class="csp-hero__lab">
        <div class="csp-hero__story">
          <ol aria-label="From strict to safe">
            <li v-for="s in CSP_STEPS" :key="s.id">
              <button type="button" :aria-pressed="step === s.id" @click="goTo(s.id)">{{ s.label }}</button>
            </li>
          </ol>
          <p aria-live="polite">{{ storyOf(verdict) }}</p>
        </div>
        <div class="csp-hero__columns">
          <CspPolicyEditor :policy="policy" :mode="verdict.mode" @type="type" @mode="setMode" />
          <CspCheckout :verdict="verdict" />
          <CspReportList :verdict="verdict" @allow="allow" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.csp-hero {
  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 44% 50% at 50% 40%, rgba(96, 165, 250, 0.08), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.csp-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.csp-hero :deep(.feature-intro__title) {
  max-width: 17em;
}

.csp-hero__lab {
  margin-top: 22px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.csp-hero__story {
  display: flex;
  gap: 18px;
  align-items: center;
  padding: 14px 18px;
  border-bottom: 1px solid theme('colors.landing-border');
}

.csp-hero__story ol {
  display: flex;
  flex: none;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.csp-hero__story button {
  min-height: 36px;
  padding: 0 13px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-base');
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.code.text');
}

.csp-hero__story button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.csp-hero__story button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.csp-hero__story button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.csp-hero__story p {
  font-size: 15px;
  line-height: 1.45;
  color: theme('colors.code.text');
}

.csp-hero__columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr) minmax(0, 1fr);
  height: 496px;
}

/* The three columns and the heads they share. */
.csp-hero__columns > * {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding: 18px;
}

.csp-hero__columns > * + * {
  border-left: 1px solid theme('colors.landing-border');
}

.csp-hero__columns :deep(.csp-head) {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  min-height: 38px;
  margin-bottom: 10px;
}

.csp-hero__columns :deep(.csp-head h2) {
  font-size: 14px;
  font-weight: 600;
}

@media (max-width: 1279px) {
  .csp-hero__story {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .csp-hero__columns {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-rows: 540px auto;
    height: auto;
  }

  .csp-hero__columns > :nth-child(3) {
    grid-column: 1 / -1;
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }
}

@media (max-width: 767px) {
  .csp-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .csp-hero__wrap {
    padding: 0 16px;
  }

  .csp-hero__lab {
    margin: 20px -8px 0;
  }

  .csp-hero__story {
    padding: 12px;
  }

  .csp-hero__story ol {
    width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .csp-hero__story button {
    min-height: 44px;
  }

  /* Three lines: the page below stays where it is when the sentence changes. */
  .csp-hero__story p {
    min-height: 66px;
  }

  /* The page first, then its reports, then the policy. */
  .csp-hero__columns {
    display: flex;
    flex-direction: column;
  }

  .csp-hero__columns > * {
    padding: 14px 12px;
  }

  .csp-hero__columns > * + * {
    border-left: 0;
  }

  .csp-hero__columns > :nth-child(1) { order: 3; }
  .csp-hero__columns > :nth-child(2) { order: 1; }
  .csp-hero__columns > :nth-child(3) { order: 2; }

  .csp-hero__columns > :nth-child(1),
  .csp-hero__columns > :nth-child(3) {
    border-top: 1px solid theme('colors.landing-border');
  }
}
</style>
