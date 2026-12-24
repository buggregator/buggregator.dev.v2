<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import BehindPage from '~/components/features/testing/BehindPage.vue'
import ShopPage from '~/components/features/testing/ShopPage.vue'
import TestSteps from '~/components/features/testing/TestSteps.vue'
import TestVerdict from '~/components/features/testing/TestVerdict.vue'
import { useTestRun } from '~/components/features/testing/useTestRun'
import { SCENARIOS } from '~/data/testing-demo'

// The hero of /features/testing-api: one test against the shop. Its last line
// finds what the page does not show; without it the same run is green.
const lab = ref<HTMLElement | null>(null)
const { scenario, hasCheck, clock, isRunning, steps, shopStage, events, verdict, play, pick, toggleCheck } = useTestRun(lab)
</script>

<template>
  <section class="testing-hero">
    <div class="testing-hero__wrap">
      <FeatureIntro
        feature="testing"
        layout="row"
        title="The page says “Thank you”. Your test knows better"
        text="A browser test sees the page. Buggregator sees the rest: the SMS, the mail, the webhook and the job that failed. Your test waits for them, then checks that nothing broke."
      />
      <div ref="lab" class="lab">
        <div class="lab__bar">
          <div class="lab__scenarios" role="group" aria-label="What happens in the shop">
            <button
              v-for="{ id, label } in SCENARIOS"
              :key="id"
              type="button"
              class="lab__scenario"
              :aria-pressed="scenario === id"
              @click="pick(id)"
            >
              {{ label }}
            </button>
          </div>
          <button type="button" class="lab__run" @click="play">
            <FeatureIcon name="play" />{{ isRunning ? 'Running' : 'Run the test' }}
          </button>
        </div>
        <TestVerdict :verdict="verdict" :is-running="isRunning" :clock="clock" />
        <div class="lab__stage">
          <TestSteps :steps="steps" :has-check="hasCheck" :can-edit="scenario !== 'noSms'" @toggle="toggleCheck" />
          <div class="lab__shop">
            <ShopPage :stage="shopStage" />
            <BehindPage :events="events" :gave-up="scenario === 'noSms' && !isRunning" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.testing-hero {
  padding: 108px 0 72px;
  background: radial-gradient(ellipse 50% 50% at 70% 45%, rgba(251, 113, 133, 0.06), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.testing-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.lab {
  margin-top: 28px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.lab__bar {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid theme('colors.landing-border');
}

.lab__scenarios {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
}

.lab__scenario {
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.lab__scenario:hover {
  background: theme('colors.landing-surface');
  color: #fff;
}

.lab__scenario[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.lab__run {
  --icon-size: 17px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-width: 146px;
  min-height: 40px;
  padding: 0 20px;
  border-radius: 12px;
  background: theme('colors.accent.strong');
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 150ms ease;
}

.lab__run:hover {
  background: theme('colors.accent.strong-hover');
}

.lab__scenario:focus-visible,
.lab__run:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.lab__stage {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
}

.lab__shop {
  display: grid;
  gap: 14px;
  align-content: start;
  padding: 16px;
}

@media (max-width: 899px) {
  .lab__stage {
    grid-template-columns: minmax(0, 1fr);
  }

  /* What the visitor watches comes first on a phone, then the test. */
  .lab__shop {
    order: -1;
    border-bottom: 1px solid theme('colors.landing-border');
  }
}

@media (max-width: 767px) {
  .testing-hero {
    padding-top: 92px;
  }

  .testing-hero__wrap {
    padding: 0 16px;
  }

  .lab__scenario,
  .lab__run {
    min-height: 44px;
  }
}

@media (max-width: 599px) {
  .lab__bar {
    flex-direction: column;
    align-items: stretch;
    padding: 12px;
  }

  .lab__scenario {
    flex: 1;
    padding: 0 6px;
  }

  .lab__shop {
    padding: 12px;
  }
}
</style>
