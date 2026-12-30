<script setup lang="ts">
import LitCode from '~/components/features/inspector/LitCode.vue'
import PluginCard from '~/components/features/plugins/PluginCard.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { litLines, ORDER_CARD, ORDER_PARTS, ORDER_REQUEST, PLUGIN_SOURCES } from '~/data/plugins-demo'

// A whole plugin, the request it reads and the card it makes. The chosen part
// is lit in all three.
const picked = ref('title')
const part = computed(() => ORDER_PARTS.find(p => p.value === picked.value)!)
const source = computed(() => litLines(PLUGIN_SOURCES.orders.trimEnd(), ...part.value.code))
const request = computed(() => litLines(ORDER_REQUEST, part.value.request))
</script>

<template>
  <div class="parts" data-theme="dark">
    <div class="parts__bar">
      <SegmentedButtons v-model="picked" :options="ORDER_PARTS" label="Part of the plugin" />
      <p aria-live="polite">{{ part.question }}</p>
    </div>
    <div class="parts__stage">
      <div class="parts__box parts__box--code">
        <h3>orders.lua</h3>
        <LitCode :lines="source" lang="lua" label="The plugin orders.lua" />
      </div>
      <div class="parts__side">
        <div class="parts__box">
          <h3 class="parts__words">Your shop sends this</h3>
          <LitCode :lines="request" lang="json" label="The request" />
        </div>
        <div class="parts__card">
          <h3 class="parts__words">You see this</h3>
          <PluginCard :card="ORDER_CARD" :lit="part.card" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.parts {
  overflow: hidden;
  border-radius: 14px;
  background: var(--bg-soft);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
  color: var(--text);
}

.parts__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.parts__bar p {
  flex: 1 1 20em;
  font-size: 15px;
  line-height: 1.45;
  color: var(--text-2);
}

.parts__stage {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 6fr);
  gap: 16px;
  padding: 16px;
}

.parts__side {
  display: grid;
  gap: 16px;
  align-content: start;
  min-width: 0;
}

.parts__box {
  min-width: 0;
  overflow: hidden;
  border-radius: 12px;
  background: var(--code-bg);
  box-shadow: inset 0 0 0 1px var(--line);
}

.parts__box h3 {
  padding: 10px 18px;
  border-bottom: 1px solid var(--line);
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--text-2);
}

.parts__box :deep(.lit-code) {
  background: none;
}

.parts h3.parts__words {
  font-family: var(--font-ui);
  font-size: 14px;
}

.parts__card h3.parts__words {
  margin-bottom: 14px;
  font-weight: 500;
  letter-spacing: 0;
  color: var(--text-2);
}

.parts__box :deep(.lit-code__line--lit) {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.parts__card {
  padding: 16px;
  border-radius: 12px;
  background: var(--bg);
  box-shadow: inset 0 0 0 1px var(--line);
}

@media (max-width: 999px) {
  .parts__stage {
    grid-template-columns: minmax(0, 1fr);
  }

  /* The card right under the choice, the plugin after it. */
  .parts__box--code {
    order: 1;
  }
}

@media (max-width: 767px) {
  .parts__bar,
  .parts__stage {
    padding: 12px;
  }

  .parts__bar p {
    flex-basis: 100%;
  }

  .parts__card {
    padding: 12px;
  }
}
</style>
