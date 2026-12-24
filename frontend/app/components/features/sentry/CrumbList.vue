<script setup lang="ts">
import type { Crumb } from './checkout-story'

// Breadcrumbs: when, what kind, what.
defineProps<{ title: string, crumbs: Crumb[] }>()
</script>

<template>
  <div class="crumbs">
    <h3>{{ title }}</h3>
    <ol>
      <li v-for="crumb in crumbs" :key="crumb.at" :class="crumb.tone && `crumbs__item--${crumb.tone}`">
        <span class="crumbs__time">{{ crumb.at.toFixed(3) }} s</span>
        <span class="crumbs__kind">{{ crumb.kind }}</span>
        <span>{{ crumb.text }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.crumbs {
  padding: 14px 20px 18px;
}

.crumbs h3 {
  margin-bottom: 4px;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  color: var(--text-3);
}

.crumbs ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

.crumbs li {
  display: grid;
  grid-template-columns: 62px 74px minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
  padding: 5px 0;
  border-top: 1px solid var(--line);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.4;
  color: var(--text);
  animation: crumb-in 0.25s both;
}

.crumbs li:first-child {
  border-top: 0;
}

@keyframes crumb-in {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}

.crumbs__time {
  text-align: right;
  white-space: nowrap;
  color: var(--text-3);
}

.crumbs__kind {
  font-weight: 500;
  color: var(--text-3);
}

.crumbs__item--warning > :not(.crumbs__time) { color: theme('colors.warn.DEFAULT'); }
.crumbs__item--error > :not(.crumbs__time) { color: var(--err); }

@media (max-width: 639px) {
  .crumbs {
    padding: 14px 14px 18px;
  }

  .crumbs li {
    grid-template-columns: 58px 46px minmax(0, 1fr);
    font-size: 12.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .crumbs li {
    animation: none;
  }
}
</style>
