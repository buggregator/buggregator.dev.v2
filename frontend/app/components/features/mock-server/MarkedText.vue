<script setup lang="ts">
import { markedPieces } from '~/shared/lib/mock/pieces'

// Code with the part to look at marked: «[[PUT]] /v2/parcels/5207».
defineProps<{ text: string }>()
</script>

<template>
  <code class="marked-text"><component :is="piece.isMarked ? 'mark' : 'span'" v-for="(piece, i) in markedPieces(text)" :key="i">{{ piece.text }}</component></code>
</template>

<style scoped>
.marked-text {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.marked-text mark {
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--mark-bg, var(--accent));
  font-weight: 500;
  color: var(--mark-color, var(--on-accent));
}
</style>
