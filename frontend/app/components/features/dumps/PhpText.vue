<script setup lang="ts">
import { codePieces } from '~/shared/lib/code/code-pieces'

// A line or two of PHP in the colours of an editor, without a box.
const props = defineProps<{ code: string }>()
const pieces = computed(() => codePieces(props.code, 'phpFull'))
</script>

<template>
  <code class="php-text"><span v-for="(piece, i) in pieces" :key="i" :class="piece.kind && `php-text__${piece.kind}`">{{ piece.text }}</span></code>
</template>

<style scoped>
.php-text {
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  white-space: pre;
  color: var(--code-text);
}

.php-text__keyword { color: theme('colors.code.keyword'); }
.php-text__string { color: theme('colors.code.string'); }
.php-text__variable { color: theme('colors.code.number'); }
.php-text__name { color: theme('colors.code.number'); }
</style>
