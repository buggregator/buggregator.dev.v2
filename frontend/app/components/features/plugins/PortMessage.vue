<script setup lang="ts">
import PluginCard from '~/components/features/plugins/PluginCard.vue'
import { TRACKER_BYTES, TRACKER_CARD } from '~/data/plugins-demo'

// A message of a device over TCP: its bytes by their meaning, and its card.
</script>

<template>
  <div class="port" data-theme="dark">
    <dl class="port__bytes" aria-label="The 15 bytes of the message">
      <div v-for="field in TRACKER_BYTES" :key="field.name">
        <dd class="port__hex">{{ field.hex }}</dd>
        <dt>{{ field.name }}</dt>
        <dd>{{ field.value }}</dd>
      </div>
    </dl>
    <PluginCard :card="TRACKER_CARD" />
  </div>
</template>

<style scoped>
.port {
  display: grid;
  gap: 18px;
  padding: 18px;
  border-radius: 14px;
  background: var(--bg-soft);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
  color: var(--text);
}

.port__bytes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
}

.port__bytes > div {
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--code-bg);
  box-shadow: inset 0 0 0 1px var(--line);
  font-size: 13px;
  line-height: 1.5;
}

.port__bytes dt {
  color: var(--text-3);
}

.port__bytes dd {
  margin: 0;
  color: var(--text-2);
}

.port__bytes .port__hex {
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--code-key);
}

@media (max-width: 767px) {
  .port {
    padding: 12px;
  }
}
</style>
