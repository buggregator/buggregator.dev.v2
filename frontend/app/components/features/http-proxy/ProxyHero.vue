<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import CapturedCalls from '~/components/features/http-proxy/CapturedCalls.vue'
import PaymentWire from '~/components/features/http-proxy/PaymentWire.vue'
import RealApi from '~/components/features/http-proxy/RealApi.vue'
import RulePicker from '~/components/features/http-proxy/RulePicker.vue'
import ShopPage from '~/components/features/http-proxy/ShopPage.vue'
import { usePaymentClock } from '~/components/features/http-proxy/usePaymentClock'
import measuredRuns from '~/data/mocks/http-proxy-runs.json'
import { APPS, STORIES, STORY_WAITING, type RunSet } from '~/data/proxy-demo'
import { apiStateAt, apiTook, apiWireAt, appWireAt, duration, outcomeOf } from '~/shared/lib/proxy/payment-run'

// The hero of /features/http-proxy: one payment between a shop, a rule and
// the real API. Ten measured runs, played in real time.
const runs = measuredRuns as RunSet

const stage = ref<HTMLElement | null>(null)
const { rule, app, run, time, hop, isOver, calls, openCall, restart } = usePaymentClock(stage, runs)

const appWire = computed(() => appWireAt(run.value, time.value, hop.value))
const apiWire = computed(() => apiWireAt(run.value, time.value, hop.value))
const apiState = computed(() => apiStateAt(run.value, time.value, hop.value))
const outcome = computed(() => (isOver.value ? outcomeOf(run.value) : null))
const how = computed(() => APPS.find(a => a.value === app.value)!.how)
// Five minutes are long: that story is told at once.
const story = computed(() => {
  const isKnown = isOver.value || (rule.value === 'hang' && app.value === 'plain')
  return isKnown ? STORIES[rule.value][app.value] : STORY_WAITING
})
</script>

<template>
  <section class="proxy-hero">
    <div class="proxy-hero__wrap">
      <FeatureIntro
        class="proxy-hero__intro"
        feature="proxy"
        layout="row"
        app-href="#screen"
        title="See every API call your app makes, and break it on purpose"
        text="Buggregator stands between your app and a real API. It keeps each call with its answer. One rule, and that API is busy, slow or silent. Your app changes nothing."
      />

      <div ref="stage" class="stage">
        <div class="stage__line">
          <div class="stage__shop">
            <h2 class="stage__title">What the customer sees</h2>
            <ShopPage :seconds="Math.floor(time / 1000)" :outcome="outcome" @again="restart" />
          </div>
          <PaymentWire v-bind="appWire" />
          <div class="stage__rule">
            <h2 class="stage__title"><FeatureIcon name="proxy" />Rule in Buggregator</h2>
            <RulePicker v-model="rule" />
          </div>
          <PaymentWire v-bind="apiWire" />
          <div class="stage__api">
            <h2 class="stage__title">The real API</h2>
            <RealApi :state="apiState" :answered-in="duration(apiTook(run))" :is-held="rule === 'slow'" />
          </div>
        </div>

        <div class="stage__apps">
          <span>How the shop calls it</span>
          <SegmentedButtons v-model="app" class="stage__segments" :options="APPS" label="How the shop calls the API" />
          <code>{{ how }}</code>
        </div>
        <p class="stage__story" aria-live="polite">{{ story }}</p>
        <CapturedCalls v-model:open="openCall" :run="run" :calls="calls" :time="time" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.proxy-hero {
  padding: 92px 0 56px;
  background: radial-gradient(ellipse 50% 60% at 50% 40%, rgba(59, 130, 246, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.proxy-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

/* The whole stage fits the first screen: the words above it stand closer. */
.proxy-hero__intro {
  --intro-title-margin: 10px 0 8px;

  margin-bottom: 18px;
}

.stage {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.stage__line {
  display: grid;
  grid-template-columns: 270px minmax(56px, 1fr) 372px minmax(56px, 1fr) 262px;
  padding: 16px 22px 14px;
}

.stage__title {
  --icon-size: 18px;

  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.stage__title .feature-icon {
  color: theme('colors.on-dark.secondary');
}

.stage__apps {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  padding: 0 22px 12px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.stage__apps code {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: theme('colors.code.text');
}

.stage__story {
  min-height: 46px;
  padding: 11px 22px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
}

@media (max-width: 1239px) {
  .stage__line {
    grid-template-columns: 236px minmax(40px, 1fr) 322px minmax(40px, 1fr) 208px;
    padding: 18px 18px 14px;
  }

  .stage__apps,
  .stage__story {
    padding-right: 18px;
    padding-left: 18px;
  }
}

/* No wires: the customer, the rule and the API stand under each other, so the
   result stays in view over the buttons. */
@media (max-width: 1023px) {
  .stage__line {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
  }

  .stage__api {
    grid-column: 1 / -1;
  }

  .stage__story {
    min-height: 71px;
  }
}

@media (max-width: 767px) {
  .proxy-hero {
    padding-top: 90px;
  }

  .proxy-hero__wrap {
    padding: 0 16px;
  }

  .stage__line {
    grid-template-columns: minmax(0, 1fr);
    padding: 14px;
  }

  .stage__apps {
    gap: 8px;
    padding: 0 14px 14px;
  }

  .stage__segments {
    display: flex;
    width: 100%;
  }

  .stage__segments :deep(button) {
    flex: 1;
    padding: 0 6px;
  }

  .stage__story {
    min-height: 92px;
    padding: 12px 14px;
    font-size: 15px;
  }
}
</style>
