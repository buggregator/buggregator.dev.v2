<script setup lang="ts">
import { bodyPieces } from '~/shared/lib/http-dumps/body-text'

// A request body as text: ⟦marked⟧ parts stand out, an order number stays on
// one line. The parent sets --mark-bg and --mark-color.
const props = defineProps<{ text: string }>()
const pieces = computed(() => bodyPieces(props.text))
</script>

<template>
  <span class="body-text"><component :is="piece.kind === 'mark' ? 'mark' : 'span'" v-for="(piece, i) in pieces" :key="i" :class="{ 'body-text__order': piece.kind === 'order' }">{{ piece.text }}</component></span>
</template>

<style scoped>
.body-text mark {
  padding: 1px 2px;
  border-radius: 3px;
  background: var(--mark-bg, theme('colors.warn.DEFAULT'));
  font-weight: 500;
  color: var(--mark-color, var(--on-accent));
}

.body-text__order {
  white-space: nowrap;
}
</style>
