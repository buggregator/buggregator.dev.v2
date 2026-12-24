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
/* The tabs look like the other short choices (SegmentedButtons). */
.case-tabs__list {
  display: inline-flex;
  gap: 2px;
  max-width: 100%;
  margin-bottom: 12px;
  padding: 3px;
  overflow-x: auto;
  border-radius: 9px;
  scrollbar-width: none;
  background: var(--bg-soft);
  box-shadow: inset 0 0 0 1px var(--line);
}

.case-tabs__tab {
  min-height: 32px;
  padding: 0 14px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text-2);
}

.case-tabs__tab:hover {
  color: var(--text);
}

.case-tabs__tab[aria-selected="true"] {
  color: var(--text);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line-strong);
}

.case-tabs__tab:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

@media (max-width: 767px) {
  .case-tabs__tab {
    min-height: 44px;
  }
}
</style>
