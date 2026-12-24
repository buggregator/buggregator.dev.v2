<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import StatusCode from '~/components/features/page/StatusCode.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FORWARD_YAML, FORWARDED_CALLS } from '~/data/mock-demo'

// Three real calls: two went on to the API, one got the answer of a rule.
</script>

<template>
  <div class="forward">
    <ul class="forward__calls">
      <li v-for="item in FORWARDED_CALLS" :key="item.call">
        <code>{{ item.call }}</code>
        <StatusCode class="forward__status" :status="item.status" />
        <p :class="{ 'forward__own': !item.isForwarded }"><FeatureIcon :name="item.isForwarded ? 'arrow-right' : 'mock-server'" />{{ item.by }}</p>
      </li>
    </ul>
    <div>
      <CodeTabs :tabs="[{ id: 'yaml', label: 'buggregator.yaml', lang: 'config', code: FORWARD_YAML }]" label="Forwarding rules" />
      <p class="forward__note">Forwarding rules live in <code>buggregator.yaml</code> only. Rules from the file come before those made on the screen.</p>
    </div>
  </div>
</template>

<style scoped>
.forward {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 28px;
  align-items: center;
}

.forward__calls {
  margin: 0;
  padding: 8px 20px;
  list-style: none;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.forward__calls li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 3px 14px;
  align-items: center;
  padding: 13px 0;
}

.forward__calls li + li {
  border-top: 1px solid theme('colors.landing-border');
}

.forward code {
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
}

.forward__calls code {
  font-size: 14px;
  overflow-wrap: anywhere;
}

.forward__status {
  font-size: 13px;
  line-height: 22px;
}

.forward__calls p {
  display: flex;
  grid-column: 1 / -1;
  gap: 8px;
  align-items: center;
  font-size: 14.5px;
  color: theme('colors.accent.hover');
}

.forward__calls .forward__own {
  color: var(--accent-text);
}

.forward__note {
  margin-top: 16px;
  font-size: 14.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.forward__note code {
  font-size: 0.92em;
}

@media (max-width: 899px) {
  .forward {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .forward__calls {
    padding: 4px 14px;
  }
}
</style>
