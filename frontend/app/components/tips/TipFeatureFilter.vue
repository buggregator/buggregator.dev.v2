<script setup lang="ts">
import { tipFeatureKey, type TipFeature } from '~/composables/useTips'

// Filter by feature as plain links (?feature=<key>): works without JS,
// can be shared, and the server renders the filtered list.
defineProps<{
  features: TipFeature[]
  active: TipFeature | null
}>()
</script>

<template>
  <nav aria-label="Filter tips by feature">
    <ul class="tip-chips">
      <li>
        <NuxtLink
          to="/tips"
          class="tip-chip"
          :aria-current="active === null ? 'page' : undefined"
        >All</NuxtLink>
      </li>
      <li v-for="f in features" :key="f">
        <NuxtLink
          :to="{ path: '/tips', query: { feature: tipFeatureKey(f) } }"
          class="tip-chip"
          :aria-current="active === f ? 'page' : undefined"
        >{{ f }}</NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.tip-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tip-chip {
  display: inline-flex;
  align-items: center;
  min-height: 42px;
  padding: 0 16px;
  border-radius: var(--r);
  font-size: 15.5px;
  font-weight: 500;
  color: var(--text-2);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
  text-decoration: none;
}

.tip-chip:hover {
  color: var(--text);
  background: var(--surface-2);
}

.tip-chip[aria-current] {
  color: var(--text);
  background: var(--info-bg);
  box-shadow: inset 0 0 0 2px var(--action);
}

.tip-chip:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

@media (max-width: 767px) {
  .tip-chip {
    min-height: 44px;
  }
}
</style>
