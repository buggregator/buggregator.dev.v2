<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { RULES } from '~/data/proxy-demo'
import type { RuleId } from '~/shared/lib/proxy/payment-run'

// The rule in Buggregator: what it does with the payment call.
const model = defineModel<RuleId>({ required: true })
</script>

<template>
  <div class="rule">
    <p class="rule__when"><span>When the app calls</span> POST api.payments.example/v1/charges</p>
    <div class="rule__options" role="group" aria-label="What the rule does">
      <button v-for="rule in RULES" :key="rule.id" type="button" class="rule__option" :aria-pressed="model === rule.id" @click="model = rule.id">
        <code>{{ rule.code }}</code><span>{{ rule.label }}</span><FeatureIcon name="check" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.rule {
  display: flex;
  flex-direction: column;
  height: 224px;
  padding: 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: theme('colors.landing-base');
}

.rule__when {
  padding: 0 4px 9px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.rule__when span {
  display: block;
  font-family: "DM Sans", sans-serif;
  color: theme('colors.on-dark.secondary');
}

.rule__options {
  display: grid;
  flex: 1;
  gap: 1px;
}

.rule__option {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr) 20px;
  gap: 10px;
  align-items: center;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 14px;
  text-align: left;
  color: theme('colors.code.text');
}

.rule__option:hover {
  background: theme('colors.landing-elevated');
  color: var(--text);
}

.rule__option[aria-pressed="true"] {
  border-color: transparent;
  background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 20px) no-repeat, var(--info-bg);
  font-weight: 600;
  color: var(--text);
}

.rule__option:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.rule__option code {
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  background: theme('colors.landing-surface');
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  text-align: center;
  color: theme('colors.code.text');
}

.rule__option .feature-icon {
  visibility: hidden;
}

.rule__option[aria-pressed="true"] .feature-icon {
  visibility: visible;
}

@media (max-width: 1239px) {
  .rule__option {
    grid-template-columns: 76px minmax(0, 1fr) 16px;
    padding: 0 8px;
    font-size: 13.5px;
  }
}

@media (max-width: 767px) {
  .rule {
    height: auto;
  }

  .rule__options {
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .rule__option {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    min-height: 52px;
    padding: 5px 10px;
    border-color: theme('colors.landing-border');
    line-height: 1.3;
  }

  .rule__option:first-child {
    grid-column: 1 / -1;
    min-height: 44px;
  }

  .rule__option code {
    border: 0;
    background: none;
    font-size: 13px;
    text-align: left;
    color: inherit;
  }

  .rule__option .feature-icon {
    display: none;
  }
}
</style>
