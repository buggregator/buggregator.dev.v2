<script setup lang="ts">
import { SITE_ICONS, type SiteIconName } from '~/data/feature-icons'

// One icon of the site, in the text colour: static markup, the same on server
// and client. 16 px, or the `--icon-size` the parent sets. `name`: from the
// shared set; `svg`: an icon of one page, made with `outlineIcon`.
defineProps<{ name: SiteIconName, svg?: undefined } | { svg: string, name?: undefined }>()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <span class="feature-icon" aria-hidden="true" v-html="svg ?? SITE_ICONS[name!]" />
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

.feature-icon :deep(svg[fill="none"]) {
  fill: none;
  stroke: currentColor;
}

/* The one accented detail of a brand book icon. */
.feature-icon :deep(.a) {
  stroke: var(--icon-accent, theme('colors.accent.DEFAULT'));
}
</style>
