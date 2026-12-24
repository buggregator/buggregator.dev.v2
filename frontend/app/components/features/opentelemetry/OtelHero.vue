<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import ExampleChips from './ExampleChips.vue'
import OtelApp from './OtelApp.vue'
import OtelArrivals from './OtelArrivals.vue'
import OtelWire from './OtelWire.vue'
import { EXAMPLES, FIRST_SETUP, isSameAddress, outcomeOf, type Address, type OtlpSetup } from './otlp-setup'

// The hero of /features/opentelemetry: set the address as your app has it and
// see what arrives. A table of real runs (otlp-runs.ts), not a simulation.
const setup = ref<OtlpSetup>({ ...FIRST_SETUP })
const outcome = computed(() => outcomeOf(setup.value))
const current = computed(() => EXAMPLES.findIndex(e => isSameAddress(e.address, setup.value)))
const chips = ref<InstanceType<typeof ExampleChips> | null>(null)

function setAddress(change: Partial<Address>) {
  setup.value = { ...setup.value, ...change }
}

// The button that was pressed goes away with the failure: the focus goes on.
function fix(change: Partial<Address>) {
  setAddress(change)
  chips.value?.focusFirst()
}
</script>

<template>
  <section class="otel-hero">
    <div class="otel-hero__wrap">
      <FeatureIntro
        feature="opentelemetry"
        layout="row"
        title="Keep OpenTelemetry, change the address"
        text="Traces, logs and metrics from the SDK or Collector you already run. Your code stays as it is. Set the address here and see what arrives."
        app-href="#screens"
      />
      <div class="otel-hero__app">
        <ExampleChips ref="chips" :examples="EXAMPLES" :current="current" label="Try" is-app @pick="setAddress(EXAMPLES[$event]!.address)" />
        <div class="otel-hero__parts">
          <OtelApp v-model="setup" :outcome="outcome" />
          <OtelWire :address="setup" :is-arriving="outcome === 'arrives'" />
          <OtelArrivals :setup="setup" :outcome="outcome" @fix="fix" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.otel-hero {
  --title-width: none;
  --intro-title-margin: 14px 0 10px;

  padding: 108px 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.otel-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.otel-hero__app {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.otel-hero__parts {
  display: grid;
  grid-template-columns: minmax(0, 452px) 132px minmax(0, 1fr);
  min-height: 488px;
}

@media (max-width: 1199px) {
  .otel-hero__parts {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  }
}

@media (max-width: 899px) {
  .otel-hero__parts {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .otel-hero {
    padding-top: 92px;
  }

  .otel-hero__wrap {
    padding: 0 16px;
  }
}
</style>
