<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import AppChat from '~/components/features/llm-calls/AppChat.vue'
import ShopChat from '~/components/features/llm-calls/ShopChat.vue'
import { useWire } from '~/components/features/llm-calls/useWire'
import { EXPLANATIONS, type LlmDemo } from '~/data/llm-calls-demo'

// The hero of /features/llm-calls: the customer's chat beside the same chat
// in Buggregator, and a line from an answer to the call it came from.
defineProps<{ chat: LlmDemo['chat'] }>()

const selected = ref(0)
const openCall = ref<number | null>(null)
const explanation = computed(() => EXPLANATIONS[selected.value]!)
watch(selected, () => { openCall.value = null })

const stage = ref<HTMLElement | null>(null)
const { wire, measure } = useWire(stage, () => ({
  answer: `[data-answer="${selected.value}"]`,
  call: `[data-call="${explanation.value.answeredBy}"]`,
  app: '.llm-hero__app',
}))
watch([selected, openCall], measure, { flush: 'post' })
</script>

<template>
  <section class="llm-hero">
    <div class="llm-hero__wrap">
      <FeatureIntro
        feature="llm"
        layout="row"
        title="See what your AI bot did, not only what it said"
        text="Buggregator keeps every call your app makes to OpenAI, Anthropic, Gemini or Ollama and puts the calls of one chat together: prompts, tools, errors, tokens and cost."
      />

      <div ref="stage" class="llm-hero__stage">
        <svg class="llm-hero__wire" aria-hidden="true">
          <template v-if="wire">
            <path :d="wire.path" />
            <circle r="4" :cx="wire.from.x" :cy="wire.from.y" />
            <circle r="4" :cx="wire.to.x" :cy="wire.to.y" />
          </template>
        </svg>
        <div>
          <h2>What the customer saw</h2>
          <ShopChat v-model="selected" :turns="chat.turns" />
        </div>
        <div>
          <h2>What Buggregator shows</h2>
          <AppChat v-model:open-call="openCall" class="llm-hero__app" :chat="chat" :explanation="explanation" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.llm-hero {
  padding: 108px 0 72px;
  background: radial-gradient(ellipse 50% 50% at 20% 40%, rgba(96, 165, 250, 0.07), transparent 70%) theme('colors.landing-deepest');
}

.llm-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.llm-hero__stage {
  position: relative;
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 0 72px;
  align-items: start;
  margin-top: 32px;
}

.llm-hero__stage h2 {
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.llm-hero__wire {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.llm-hero__wire path {
  fill: none;
  stroke: theme('colors.accent.DEFAULT');
  stroke-width: 2;
}

.llm-hero__wire circle {
  fill: theme('colors.accent.DEFAULT');
}

@media (max-width: 1199px) {
  .llm-hero__stage {
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 0 48px;
  }
}

@media (max-width: 899px) {
  .llm-hero__stage {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }

  .llm-hero__wire {
    display: none;
  }
}

@media (max-width: 767px) {
  .llm-hero {
    padding-top: 92px;
  }

  .llm-hero__wrap {
    padding: 0 16px;
  }
}
</style>
