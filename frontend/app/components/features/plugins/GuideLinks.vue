<script setup lang="ts">
import SiteLink from '~/components/ui/SiteLink.vue'
import { PLUGIN_GUIDES } from '~/data/plugins-demo'

// The guides of the docs, one per task.
</script>

<template>
  <ul class="guides">
    <li v-for="guide in PLUGIN_GUIDES" :key="guide.href">
      <SiteLink :href="guide.href">{{ guide.title }}</SiteLink>
      <p>{{ guide.text }}</p>
    </li>
  </ul>
</template>

<style scoped>
.guides {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 40px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.guides li {
  padding: 14px 0 18px;
  border-top: 1px solid var(--line);
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-2);
}

.guides :deep(.site-link) {
  font-size: 18px;
  font-weight: 600;
}

@media (max-width: 767px) {
  .guides {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
