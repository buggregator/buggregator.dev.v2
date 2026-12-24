<script setup lang="ts">
import { cloneVNode, Comment, type VNode } from 'vue'
import BrandPattern from '~/components/brand/BrandPattern.vue'
import { PAGE_PICTURES, type PageId } from '~/data/page-pictures'

// The root of a page: its ground and, behind the first screen, its own picture
// (app/data/page-pictures.ts). The slot is flat: the hero, then the sections.
const props = defineProps<{ page: PageId }>()
const slots = defineSlots<{ default: () => VNode[] }>()
const { tone, ...picture } = PAGE_PICTURES[props.page] ?? {}
const hasPicture = props.page in PAGE_PICTURES

// The hero gets the theme of its ground, so that all its roles follow.
function Content() {
  const nodes = slots.default()
  const hero = nodes.findIndex(node => node.type !== Comment)
  return nodes.map((node, i) => (tone && i === hero ? cloneVNode(node, { 'data-theme': tone }) : node))
}
</script>

<template>
  <div class="feature-page" :class="[tone && `feature-page--${tone}`, { 'has-picture': hasPicture }]">
    <Content />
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

.feature-page > :deep(:first-child) {
  color: var(--text);
}

/* The hero lets the pointer through to the beetles beside its content. */
.feature-page > :deep(:first-child),
.feature-page > :deep(:first-child) > * {
  pointer-events: none;
}

.feature-page > :deep(:first-child) > * > * {
  pointer-events: auto;
}

/* The empty right side of the words is the picture's too. */
.feature-page > :deep(:first-child) .feature-intro,
.feature-page > :deep(:first-child) .feature-intro > div {
  pointer-events: none;
}

.feature-page > :deep(:first-child) .feature-intro > div > * {
  pointer-events: auto;
}

/* The first screen on a ground of its own; the sections after it keep theirs. */
.feature-page--blue { background: var(--blue-700); }
.feature-page--light { background: var(--ink-50); }

/* The picture takes the right side: the title ends before it. */
@media (min-width: 761px) {
  .feature-page.has-picture > :deep(:first-child) {
    --title-width: min(17em, calc(50vw + 230px));
  }
}

/* On a phone the picture is a strip above the words. */
@media (max-width: 760px) {
  .feature-page.has-picture {
    --feature-hero-top: 220px;
  }
}
</style>
