<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { CHECKOUT, onlyStrangerLeft, reportLine, type CheckoutPart, type CspVerdict } from '~/data/csp-demo'

// The reports of the checkout, as Buggregator lists them.
const props = defineProps<{ verdict: CspVerdict }>()
const emit = defineEmits<{ allow: [part: CheckoutPart] }>()

const rows = computed(() => props.verdict.blocked.map(part => ({ part, ...reportLine(part) })))
const isStranger = computed(() => onlyStrangerLeft(props.verdict))
const list = ref<ComponentPublicInstance | null>(null)

function allow(part: CheckoutPart) {
  emit('allow', part)
  // The row goes away with its button: the focus stays in the list.
  ;(list.value?.$el as HTMLElement | undefined)?.focus({ preventScroll: true })
}
</script>

<template>
  <div>
    <div class="csp-head">
      <h2>Buggregator lists</h2>
      <span class="csp-reports__count" :class="`csp-reports__count--${verdict.mode}`">{{ rows.length }} {{ verdict.mode === 'report' ? 'report-only' : 'blocked' }}</span>
    </div>
    <TransitionGroup ref="list" tag="ul" name="csp-reports__row" class="csp-reports" tabindex="0" aria-label="Reports">
      <li v-for="row in rows" :key="row.part" class="csp-reports__row" :class="{ 'csp-reports__row--stranger': isStranger }">
        <b><i>{{ row.directive }} blocked</i> {{ row.blocked }}</b>
        <small>{{ isStranger ? 'Nobody on your team added this one' : row.at }}</small>
        <button type="button" :aria-label="`Allow ${CHECKOUT[row.part].url}`" @click="allow(row.part)">Allow</button>
      </li>
      <li v-if="!rows.length" key="none" class="csp-reports__none">No reports. The policy lets everything through.</li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.csp-reports__count {
  padding: 2px 7px;
  border: 1px solid;
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
}

.csp-reports__count--enforce {
  border-color: rgba(251, 113, 133, 0.6);
  color: #fda4af;
}

.csp-reports__count--report {
  border-color: rgba(96, 165, 250, 0.6);
  color: theme('colors.accent.hover');
}

.csp-reports {
  display: grid;
  flex: 1;
  gap: 7px;
  align-content: start;
  min-height: 0;
  margin: 0;
  padding: 0 2px 0 0;
  overflow: auto;
  list-style: none;
  scrollbar-width: thin;
  scrollbar-color: theme('colors.landing-border-hover') transparent;
}

.csp-reports:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.csp-reports__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 2px 10px;
  align-items: center;
  padding: 8px 10px 8px 12px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-base');
}

.csp-reports__row b {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.csp-reports__row i {
  font-style: normal;
  font-weight: 400;
  color: theme('colors.code.comment');
}

.csp-reports__row small {
  grid-column: 1;
  font-size: 12.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.csp-reports__row button {
  grid-row: 1 / 3;
  grid-column: 2;
  min-height: 32px;
  padding: 0 11px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
}

.csp-reports__row button:hover {
  background: theme('colors.landing-elevated');
}

.csp-reports__row button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.csp-reports__row--stranger {
  border-color: rgba(251, 113, 133, 0.6);
  background: rgba(251, 113, 133, 0.08);
}

.csp-reports__row--stranger small {
  font-weight: 500;
  color: #fda4af;
}

.csp-reports__none {
  padding: 34px 18px;
  border: 1px dashed theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-base');
  text-align: center;
  color: theme('colors.on-dark.secondary');
}

@media (prefers-reduced-motion: no-preference) {
  .csp-reports__row-enter-active {
    transition: opacity 300ms ease-out, transform 300ms ease-out;
  }

  .csp-reports__row-enter-from {
    opacity: 0;
    transform: translateX(-10px);
  }
}

@media (max-width: 1279px) {
  .csp-reports {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .csp-reports__none {
    grid-column: 1 / -1;
  }
}

@media (max-width: 767px) {
  .csp-reports {
    grid-template-columns: minmax(0, 1fr);
    overflow: visible;
  }

  .csp-reports__row button {
    min-width: 64px;
    min-height: 44px;
  }
}
</style>
