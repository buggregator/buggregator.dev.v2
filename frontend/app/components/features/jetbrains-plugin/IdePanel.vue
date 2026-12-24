<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { IDE_ICONS } from './ide-icons'
import PanelEventCard from './PanelEventCard.vue'
import type { PanelEvent } from './payment-run'

// The panel of the plugin in the drawn IDE: its two tabs, and the events of
// the app in the first one.
const props = defineProps<{ events: readonly PanelEvent[], isBusy: boolean }>()

const TABS = [{ id: 'ui', label: 'Web UI' }, { id: 'terminal', label: 'Terminal' }] as const
const tab = ref<typeof TABS[number]['id']>('ui')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(TABS.map(t => t.id), tab)
const uid = useId()

// The events of the first draw stand still, the later ones drop in.
const lastDrawn = props.events[0]?.id ?? -1
const list = ref<HTMLElement | null>(null)
watch(() => props.events, () => list.value?.scrollTo({ top: 0 }), { flush: 'post' })
</script>

<template>
  <div class="panel">
    <div class="panel__head">
      <b>Buggregator</b>
      <div class="panel__tabs" role="tablist" aria-label="Views of the panel" @keydown="onKeydown">
        <button
          v-for="{ id, label } in TABS"
          :id="`${uid}-tab-${id}`"
          :key="id"
          :ref="el => setTabRef(id, el)"
          type="button"
          role="tab"
          :aria-selected="tab === id"
          :aria-controls="`${uid}-${id}`"
          :tabindex="tabindex(id)"
          @click="tab = id"
        >
          {{ label }}
        </button>
      </div>
      <span class="panel__tools" aria-hidden="true"><FeatureIcon :svg="IDE_ICONS.reload" /><FeatureIcon :svg="IDE_ICONS.browser" /><FeatureIcon :svg="IDE_ICONS.settings" /></span>
    </div>
    <div v-show="tab === 'ui'" :id="`${uid}-ui`" class="panel__view" role="tabpanel" :aria-labelledby="`${uid}-tab-ui`">
      <p class="panel__bar">Home <b>{{ events.length }}</b><span>{{ isBusy ? 'waiting' : 'live' }}</span></p>
      <div ref="list" class="panel__list" role="region" aria-label="Events, newest first" tabindex="0">
        <ul>
          <PanelEventCard v-for="{ id, ...event } in events" :key="id" v-bind="event" :class="{ 'panel__event--new': id > lastDrawn }" />
        </ul>
      </div>
    </div>
    <div v-show="tab === 'terminal'" :id="`${uid}-terminal`" class="panel__view panel__terminal" role="tabpanel" :aria-labelledby="`${uid}-tab-terminal`" tabindex="0">
      <p>Trap is off: this panel shows your server.</p>
      <p>With Trap, its output is here.</p>
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #111827;
  font-size: 13px;
}

.panel__head {
  display: flex;
  flex: none;
  align-items: center;
  height: 38px;
  padding-left: 12px;
  border-bottom: 1px solid #16171b;
  background: #24262c;
}

.panel__head > b {
  margin-right: 10px;
  font-weight: 600;
}

.panel__tabs {
  display: flex;
  height: 100%;
}

.panel__tabs button {
  padding: 0 10px;
  color: #a6abb5;
}

.panel__tabs button:hover {
  color: #fff;
}

.panel__tabs button[aria-selected="true"] {
  box-shadow: inset 0 -2px theme('colors.accent.DEFAULT');
  color: #fff;
}

.panel__tabs button:focus-visible,
.panel__list:focus-visible,
.panel__terminal:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.panel__tools {
  display: flex;
  gap: 10px;
  margin-left: auto;
  padding-right: 13px;
  color: #a6abb5;
}

.panel__view {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.panel__bar {
  display: flex;
  flex: none;
  gap: 10px;
  align-items: center;
  height: 38px;
  padding: 0 13px;
  border-bottom: 1px solid #374151;
  background: #1f2937;
  color: #9ca3af;
}

.panel__bar b {
  padding: 1px 8px;
  border-radius: 9px;
  background: #374151;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  color: #fff;
}

.panel__bar span {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-left: auto;
  font-size: 12px;
}

.panel__bar span::before {
  content: "";
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
}

.panel__list {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.panel__list ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.panel__event--new {
  animation: panel-drop 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes panel-drop {
  from {
    opacity: 0;
    transform: translateY(-18px);
  }
}

.panel__terminal {
  padding: 14px;
  background: #16171b;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.7;
  color: #cbd5e1;
}

@media (max-width: 767px) {
  .panel {
    height: 372px;
    border-top: 6px solid #16171b;
  }

  .panel__head {
    height: 46px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .panel__event--new {
    animation: none;
  }
}
</style>
