<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// One signal in Buggregator: its name, what came (the slot) and the way to
// its page. Empty: a dashed place that says so.
const props = defineProps<{ feature: FeatureId, title: string, link: string, isEmpty: boolean }>()
const page = FEATURE_PAGES[props.feature]
</script>

<template>
  <section class="signal" :class="{ 'signal--empty': isEmpty }">
    <h3><FeatureIcon :name="page.icon" />{{ title }}</h3>
    <p v-if="isEmpty" class="signal__body">Nothing arrived.</p>
    <template v-else>
      <div class="signal__body"><slot /></div>
      <NuxtLink :to="page.to">{{ link }}<FeatureIcon name="chevron-right" /></NuxtLink>
    </template>
  </section>
</template>

<style scoped>
.signal {
  --icon-size: 18px;

  display: grid;
  flex: 1;
  grid-template-columns: 96px minmax(0, 1fr) auto;
  gap: 4px 14px;
  align-items: center;
  padding: 11px 16px;
  border: 1px solid #374151;
  border-radius: 10px;
  background: #1b2434;
}

.signal h3 {
  display: flex;
  gap: 7px;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.signal h3 .feature-icon {
  color: #aab2bf;
}

.signal__body {
  min-width: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.65;
  overflow-wrap: anywhere;
  color: #e5e7eb;
}

.signal a {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  min-height: 32px;
  font-size: 14px;
  white-space: nowrap;
  color: #93c5fd;
}

.signal a:hover {
  color: #fff;
}

.signal a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
  border-radius: 4px;
}

.signal--empty {
  border-style: dashed;
  background: transparent;
}

.signal--empty .signal__body {
  font-family: "DM Sans", sans-serif;
  font-size: 14px;
  color: #aab2bf;
}

@media (max-width: 767px) {
  .signal a {
    min-height: 44px;
  }
}

@media (max-width: 599px) {
  .signal {
    grid-template-columns: minmax(0, 1fr) auto;
    padding: 12px 14px;
  }

  .signal__body {
    grid-column: 1 / -1;
  }
}
</style>
