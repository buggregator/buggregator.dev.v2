<script setup lang="ts">
import MockAnswer from '~/components/features/mock-server/MockAnswer.vue'
import MockCallForm from '~/components/features/mock-server/MockCallForm.vue'
import MockRuleList from '~/components/features/mock-server/MockRuleList.vue'
import { useMockRules } from '~/components/features/mock-server/useMockRules'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'

// The hero of /features/mock-server: a call the visitor writes falls through
// five rules until one answers. Every change counts at once.
const { exampleId, draft, rules, match, answer, story, outcomes, pickExample, change, moveRule, switchRule } = useMockRules()
const delayMs = computed(() => rules.value[match.value.hit]?.delayMs ?? 0)
</script>

<template>
  <section class="mock-hero">
    <div class="mock-hero__wrap">
      <FeatureIntro
        feature="mock"
        layout="row"
        title="Fake the API you’re waiting for"
        text="Write down what an API should answer, and your app can call it now. The call goes down your rules, and the first one that fits answers. Try it."
        app-href="#screen"
      />
      <div class="mock-hero__window">
        <div class="mock-hero__side">
          <h2>Your app calls<small>change anything</small></h2>
          <MockCallForm :draft="draft" :example-id="exampleId" @pick="pickExample" @change="change" />
          <MockAnswer :answer="answer" :rule-number="match.hit + 1" :delay-ms="delayMs" />
        </div>
        <div class="mock-hero__side mock-hero__side--rules">
          <h2>Your rules in Buggregator<small>first match wins</small></h2>
          <MockRuleList :rules="rules" :hit="match.hit" :outcomes="outcomes" @move="moveRule" @switch="switchRule" />
        </div>
        <p class="mock-hero__story" aria-live="polite">{{ story }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.mock-hero {
  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 45% 60% at 75% 45%, rgba(96, 165, 250, 0.08), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.mock-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.mock-hero :deep(.feature-intro__title) {
  margin: 16px 0 8px;
  text-wrap: balance;
}

.mock-hero :deep(.feature-intro__text) {
  max-width: 44em;
}

.mock-hero__window {
  display: grid;
  grid-template-columns: minmax(0, 452px) minmax(0, 1fr);
  margin-top: 20px;
  overflow: hidden;
  border: 1px solid #374151;
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.mock-hero__side {
  min-width: 0;
  padding: 16px 20px 18px;
}

.mock-hero__side--rules {
  border-left: 1px solid #374151;
  background: #0f1623;
}

.mock-hero__side h2 {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.mock-hero__side small {
  font-size: 13px;
  font-weight: 400;
  line-height: 21px;
  color: #9ca3af;
}

.mock-hero__story {
  grid-column: 1 / -1;
  min-height: 50px;
  padding: 12px 20px;
  border-top: 1px solid #374151;
  background: theme('colors.landing-surface');
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
}

@media (max-width: 1239px) {
  .mock-hero__window {
    grid-template-columns: minmax(0, 360px) minmax(0, 1fr);
  }

  .mock-hero__side {
    padding: 14px 16px 16px;
  }
}

@media (max-width: 899px) {
  .mock-hero__window {
    grid-template-columns: minmax(0, 1fr);
  }

  .mock-hero__side--rules {
    border-top: 1px solid #374151;
    border-left: 0;
  }
}

@media (max-width: 767px) {
  .mock-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .mock-hero__wrap {
    padding: 0 16px;
  }

  .mock-hero__window {
    margin: 20px -8px 0;
  }

  .mock-hero__side {
    padding: 12px 14px 14px;
  }

  .mock-hero__side small {
    display: none;
  }

  /* Four lines: the page below stays where it is when the sentence changes. */
  .mock-hero__story {
    min-height: 115px;
    padding: 12px 14px;
    font-size: 15px;
  }
}
</style>
