<script setup lang="ts">
import { CSP_ICONS } from '~/components/features/csp-reports/csp-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { CspMode } from '~/shared/lib/csp/policy'

// The header as the server would send it; its middle part is the visitor's.
defineProps<{ policy: string, mode: CspMode }>()
const emit = defineEmits<{ type: [text: string], mode: [mode: CspMode] }>()

const MODES: Array<{ id: CspMode, label: string }> = [{ id: 'report', label: 'Report only' }, { id: 'enforce', label: 'Enforce' }]
const fieldId = useId()
</script>

<template>
  <div>
    <div class="csp-head">
      <h2><label :for="fieldId">You write the policy</label></h2>
      <div class="csp-policy__modes" role="group" aria-label="Mode">
        <button v-for="m in MODES" :key="m.id" type="button" :aria-pressed="mode === m.id" @click="emit('mode', m.id)">{{ m.label }}</button>
      </div>
    </div>
    <div class="csp-policy__header">
      <b>Content-Security-Policy{{ mode === 'report' ? '-Report-Only' : '' }}:</b>
      <textarea
        :id="fieldId"
        :value="policy"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        @input="emit('type', ($event.target as HTMLTextAreaElement).value)"
      />
      <code>report-uri http://localhost:8000/csp/shop</code>
    </div>
    <p class="csp-policy__judge">
      <FeatureIcon :svg="CSP_ICONS['shield-check']" /><span>Edit it. Your own browser checks every version, in a closed frame.</span>
    </p>
  </div>
</template>

<style scoped>
.csp-policy__modes {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
}

.csp-policy__modes button {
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

.csp-policy__modes button:hover {
  background: theme('colors.landing-surface');
  color: #fff;
}

.csp-policy__modes button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.csp-policy__modes button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.csp-policy__header {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 10px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.75;
}

.csp-policy__header:focus-within {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 1px;
}

.csp-policy__header b {
  padding: 12px 14px 0;
  font-weight: 500;
  color: theme('colors.code.keyword');
  overflow-wrap: anywhere;
}

.csp-policy__header textarea {
  flex: 1;
  min-height: 150px;
  padding: 2px 14px;
  border: 0;
  outline: 0;
  background: none;
  font: inherit;
  color: theme('colors.code.string');
  white-space: pre-wrap;
  resize: none;
  overflow-wrap: anywhere;
  scrollbar-width: thin;
  scrollbar-color: theme('colors.landing-border-hover') transparent;
}

.csp-policy__header code {
  padding: 0 14px 12px;
  font: inherit;
  color: theme('colors.code.comment');
  overflow-wrap: anywhere;
}

.csp-policy__judge {
  --icon-size: 17px;

  display: flex;
  gap: 9px;
  margin-top: 12px;
  font-size: 13.5px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.csp-policy__judge > :first-child {
  margin-top: 2px;
  color: theme('colors.accent.DEFAULT');
}

@media (max-width: 767px) {
  .csp-policy__modes button {
    min-height: 44px;
  }

  /* 16 px: iOS does not zoom into the field. */
  .csp-policy__header textarea {
    font-size: 16px;
    line-height: 1.6;
  }
}
</style>
