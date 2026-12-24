<script setup lang="ts">
import { markPieces } from './log-stream'

// A text with the found words marked.
const props = defineProps<{ text: string, terms: string[] }>()
const pieces = computed(() => markPieces(props.text, props.terms))
</script>

<template>
  <span><template v-for="(piece, i) in pieces" :key="i"><mark v-if="piece.isFound">{{ piece.text }}</mark><template v-else>{{ piece.text }}</template></template></span>
</template>

<style scoped>
mark {
  padding: 0 1px;
  border-radius: 2px;
  background: theme('colors.warn.DEFAULT');
  color: #1f1703;
}
</style>
