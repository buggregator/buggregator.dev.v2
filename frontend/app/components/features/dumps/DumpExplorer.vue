<script setup lang="ts">
import DumpTree from './DumpTree.vue'
import { useOpenBranches } from './useOpenBranches'
import { ACCESS_LEGEND } from '~/data/dumps-demo'
import recorded from '~/data/mocks/dumps-feature.json'
import type { Access, DumpValue } from '~/shared/lib/dumps/tree'

// The whole order to open, and the signs that say who can read a property.
const order = recorded.order as DumpValue
const { open, isAllOpen, toggle, setAll } = useOpenBranches(order, ['customer'])
const mark = ref<Access | null>(null)

function pickAccess(access: Access) {
  mark.value = mark.value === access ? null : access
  if (mark.value) setAll(true)
}
</script>

<template>
  <div class="explorer">
    <DumpTree class="explorer__tree" :value="order" :open="open" :mark="mark" @toggle="toggle" />
    <div class="explorer__legend" role="group" aria-label="Show in the tree">
      <button
        v-for="{ access, sign, label, text } in ACCESS_LEGEND"
        :key="access"
        type="button"
        class="explorer__access"
        :class="`explorer__access--${access}`"
        :aria-pressed="mark === access"
        @click="pickAccess(access)"
      >
        <b aria-hidden="true">{{ sign }}</b><span>{{ label }}<small>{{ text }}</small></span>
      </button>
      <button type="button" class="explorer__all" @click="setAll(!isAllOpen)">{{ isAllOpen ? 'Close the branches' : 'Open the whole tree' }}</button>
      <p>Every dump has the file and the line it came from. A click opens your editor there.</p>
    </div>
  </div>
</template>

<style scoped>
.explorer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 28px;
  align-items: start;
}

.explorer__tree {
  min-height: 430px;
  padding: 20px 22px;
  border-radius: 14px;
  font-size: 14px;
}

.explorer__legend {
  display: grid;
  gap: 8px;
}

.explorer__access {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 10px 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 11px;
  background: theme('colors.landing-surface');
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  text-align: left;
}

.explorer__access:hover,
.explorer__all:hover {
  background: theme('colors.landing-elevated');
}

.explorer__access[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.explorer__access:focus-visible,
.explorer__all:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.explorer__access b {
  width: 20px;
  font-family: "JetBrains Mono", monospace;
  font-size: 24px;
  font-weight: 500;
  line-height: 1;
  text-align: center;
}

.explorer__access--protected b { color: #fcd34d; }
.explorer__access--private b { color: #fda4af; }

.explorer__access small {
  display: block;
  font-size: 13.5px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.explorer__all {
  min-height: 44px;
  margin-top: 6px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
}

.explorer__legend p {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1199px) {
  .explorer {
    grid-template-columns: minmax(0, 1fr) 260px;
  }
}

@media (max-width: 899px) {
  .explorer {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .explorer__tree {
    min-height: 300px;
    padding: 12px;
    font-size: 12px;
  }
}
</style>
