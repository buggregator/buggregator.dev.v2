<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import { PAGE_PICTURES, type PageId } from '~/data/page-pictures'

// The root of a page: its ground and, behind the first screen, its own picture
// (app/data/page-pictures.ts). The slot is flat: the hero, then the sections.
const props = defineProps<{ page: PageId }>()
const { tone, ...picture } = PAGE_PICTURES[props.page] ?? {}
const hasPicture = props.page in PAGE_PICTURES
</script>

<template>
  <div class="feature-page" :class="[tone && `feature-page--${tone}`, { 'has-picture': hasPicture }]">
    <slot />
    <!-- After the sections: they alternate by their place among the children. -->
    <BrandPattern v-if="hasPicture" :name="`pages/${page}`" v-bind="picture" is-eager />
  </div>
</template>

<style scoped>
.feature-page {
  position: relative;
  isolation: isolate;
  color: var(--text);
  background: var(--bg);
}

/* The hero lets the pointer through to the beetles beside its content. */
.feature-page > :slotted(:first-child),
.feature-page > :slotted(:first-child) > * {
  pointer-events: none;
}

.feature-page > :slotted(:first-child) > * > * {
  pointer-events: auto;
}

/* The first screen on a ground of its own; the sections after it keep theirs. */
.feature-page--blue > :slotted(:first-child) {
  --bg: #174bb8;
  --surface: #133680;
  --surface-2: #2a5fd0;
  --line: #4a78db;
  --line-strong: #93c5fd;
  --text: #fff;
  --text-2: #dce7ff;
  --text-3: #dce7ff;
  --link: #fff;
  --focus: #fff;
  --action: #fff;
  --action-hover: #dce7ff;
  --action-press: #bfd6fe;
  --on-action: #174bb8;

  color: var(--text);
}

.feature-page--blue {
  background: #174bb8;
}

.feature-page--light {
  background: #f4f7ff;
}

/* On a phone the picture is a strip above the words. */
@media (max-width: 760px) {
  .feature-page.has-picture {
    --feature-hero-top: 220px;
  }
}
</style>
