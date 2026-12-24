<script setup lang="ts">
import { SITE_ICONS, type SiteIconName } from '~/data/feature-icons'

// One icon of the site, in the text colour: static markup, the same on server
// and client. 16 px, or the `--icon-size` the parent sets.
defineProps<{ name: SiteIconName }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <span class="feature-icon" aria-hidden="true" v-html="SITE_ICONS[name]" />
</template>

<style scoped>
.feature-icon {
  display: inline-flex;
  flex: none;
  width: var(--icon-size, 16px);
  height: var(--icon-size, 16px);
  align-items: center;
  justify-content: center;
}

.feature-icon :deep(svg) {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

/* Outline icons stay outlined; only the Sentry mark is filled. */
.feature-icon :deep(svg[fill="none"]) {
  fill: none;
  stroke: currentColor;
}
</style>
