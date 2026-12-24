<script setup lang="ts">
import { hitPieces } from '~/shared/lib/html-pages/search'

// A text with the found words marked.
const props = defineProps<{ text: string, words: readonly string[] }>()
const pieces = computed(() => hitPieces(props.text, props.words))
</script>

<template>
  <component :is="piece.isHit ? 'mark' : 'span'" v-for="(piece, i) in pieces" :key="i">{{ piece.text }}</component>
</template>

<style scoped>
mark {
  border-radius: 2px;
  background: var(--accent);
  color: var(--on-accent);
}
</style>
