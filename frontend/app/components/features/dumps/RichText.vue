<script setup lang="ts">
// A sentence with `code` and **bold**, as text nodes, never as HTML.
const props = defineProps<{ text: string }>()

const parts = computed(() => props.text.split(/(\*\*.+?\*\*|`.+?`|NW-\d+)/).filter(Boolean).map((part) => {
  if (part.startsWith('**')) return { tag: 'b', text: part.slice(2, -2) }
  if (part.startsWith('`')) return { tag: 'code', text: part.slice(1, -1) }
  // An order number stays on one line.
  return { tag: 'span', text: part, isWhole: part.startsWith('NW-') }
}))
</script>

<template>
  <component :is="part.tag" v-for="(part, i) in parts" :key="i" class="rich-text" :class="{ 'rich-text--whole': part.isWhole }">{{ part.text }}</component>
</template>

<style scoped>
.rich-text--whole {
  white-space: nowrap;
}

b.rich-text {
  font-weight: 700;
  color: var(--text);
}

code.rich-text {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  font-variant-ligatures: none;
  color: var(--text-2);
}
</style>
