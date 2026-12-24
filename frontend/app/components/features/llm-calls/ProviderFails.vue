<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import ProviderTries from '~/components/features/llm-calls/ProviderTries.vue'
import RichLine from '~/components/features/llm-calls/RichLine.vue'
import { FAILURES, type FailureId, type LlmDemo } from '~/data/llm-calls-demo'

// The provider fails on purpose: pick how, read the proxy rule, see every
// try of the OpenAI SDK and the exception the app gets.
defineProps<{ failures: LlmDemo['failures'] }>()

const selected = ref<FailureId>('slow')
const current = computed(() => FAILURES.find(f => f.id === selected.value)!)
</script>

<template>
  <div class="provider-fails">
    <div class="provider-fails__choices" role="group" aria-label="What goes wrong">
      <button
        v-for="failure in FAILURES"
        :key="failure.id"
        type="button"
        class="provider-fails__choice"
        :aria-pressed="selected === failure.id"
        @click="selected = failure.id"
      >
        <FeatureIcon :name="failure.icon" />
        <span>{{ failure.label }}<small>{{ failure.hint }}</small></span>
      </button>
    </div>
    <div class="provider-fails__rule">
      <h3>The rule</h3>
      <!-- The key makes a box of its own: its copy button starts anew. -->
      <CodeTabs :key="selected" :tabs="[{ id: selected, label: 'buggregator.yaml', lang: 'rule', code: failures[selected].rule }]" label="The rule" is-wrapped />
    </div>
    <div aria-live="polite">
      <h3>{{ current.title }}</h3>
      <ProviderTries :failure="failures[selected]" />
      <p class="provider-fails__text"><RichLine :text="current.text" /></p>
    </div>
  </div>
</template>

<style scoped>
.provider-fails {
  display: grid;
  grid-template-columns: 230px minmax(0, 0.9fr) minmax(0, 1.25fr);
  gap: 24px;
  align-items: start;
}

.provider-fails h3 {
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.provider-fails__choices {
  display: grid;
  gap: 8px;
}

.provider-fails__choice {
  --icon-size: 20px;

  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 64px;
  padding: 10px 14px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 10px;
  background: theme('colors.landing-surface');
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
  text-align: left;
  color: theme('colors.code.text');
}

.provider-fails__choice small {
  display: block;
  font-size: 13px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.provider-fails__choice:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.provider-fails__choice[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.provider-fails__choice[aria-pressed="true"] small {
  color: theme('colors.code.text');
}

.provider-fails__choice:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.provider-fails__rule .code-tabs {
  min-height: 254px;
}

.provider-fails__text {
  margin-top: 12px;
  font-size: 15.5px;
  line-height: 1.55;
  color: theme('colors.code.text');
}

@media (max-width: 1199px) {
  .provider-fails {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  }

  .provider-fails__choices {
    grid-column: 1 / -1;
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 899px) {
  .provider-fails {
    grid-template-columns: minmax(0, 1fr);
  }

  .provider-fails__choices {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .provider-fails__rule .code-tabs {
    min-height: 0;
  }
}

@media (max-width: 599px) {
  .provider-fails__choice {
    gap: 9px;
    min-height: 60px;
    padding: 8px 10px;
    font-size: 14px;
  }
}
</style>
