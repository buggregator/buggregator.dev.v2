<script setup lang="ts">
import TipProse from '~/components/tips/TipProse.vue'

// Code blocks of one group="…" in a case (#9860), as tabs: Playwright | Dusk.
// Every panel is rendered on the server (search engines and «Copy» see all
// the code); only the active one is shown. Keyboard: ←/→, Home/End.
const props = defineProps<{
  group: string
  tabs: Array<{ label: string, html: string }>
}>()

const ids = props.tabs.map((_, i) => String(i))
const active = ref(ids[0]!)
const { setTabRef, tabindex, onKeydown } = useRovingTabs(ids, active)
const uid = `case-tabs-${props.group}-${useId()}`
</script>

<template>
  <div class="case-tabs">
    <div class="case-tabs__list" role="tablist" :aria-label="`Code: ${tabs.map(t => t.label).join(', ')}`" @keydown="onKeydown">
      <button
        v-for="(tab, i) in tabs"
        :id="`${uid}-tab-${i}`"
        :key="tab.label"
        :ref="el => setTabRef(String(i), el)"
        type="button"
        role="tab"
        class="case-tabs__tab"
        :aria-selected="active === String(i)"
        :aria-controls="`${uid}-panel-${i}`"
        :tabindex="tabindex(String(i))"
        @click="active = String(i)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div
      v-for="(tab, i) in tabs"
      v-show="active === String(i)"
      :id="`${uid}-panel-${i}`"
      :key="tab.label"
      role="tabpanel"
      :aria-labelledby="`${uid}-tab-${i}`"
    >
      <TipProse :html="tab.html" />
    </div>
  </div>
</template>

<style scoped>
.case-tabs__list {
  display: flex;
  gap: 2px;
  margin-bottom: -1px;
  overflow-x: auto;
  scrollbar-width: none;
}

.case-tabs__tab {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-bottom: 0;
  border-radius: 6px 6px 0 0;
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  font-size: 13px;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

.case-tabs__tab:hover {
  color: #fff;
}

.case-tabs__tab[aria-selected="true"] {
  color: #fff;
  border-color: var(--code-border);
  background: var(--code-bg);
}

.case-tabs__tab:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

/* The code box joins the active tab. */
.case-tabs :deep(.tip-code) {
  border-top-left-radius: 0;
}
</style>
