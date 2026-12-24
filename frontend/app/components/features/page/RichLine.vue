<script setup lang="ts">
// A line of text with **bold** and `code`, as text nodes, never as HTML.
const props = defineProps<{ text: string }>()

const TAGS: Record<string, 'strong' | 'code'> = { '**': 'strong', '`': 'code' }
const parts = computed(() =>
  props.text.split(/(\*\*.+?\*\*|`.+?`)/).filter(Boolean).map((part) => {
    const mark = Object.keys(TAGS).find(m => part.startsWith(m))
    return mark ? { tag: TAGS[mark]!, text: part.slice(mark.length, -mark.length) } : { text: part }
  }),
)
</script>

<template>
  <span class="rich-line"><template v-for="(part, i) in parts" :key="i"><component :is="part.tag" v-if="part.tag">{{ part.text }}</component><template v-else>{{ part.text }}</template></template></span>
</template>

<style scoped>
.rich-line strong {
  font-weight: 700;
  color: #fff;
}
</style>
