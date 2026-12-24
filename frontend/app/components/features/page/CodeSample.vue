<script setup lang="ts">
import { codePieces, type CodeLang } from '~/shared/lib/code/code-pieces'

// Highlighted code as text, never as HTML.
const props = defineProps<{
  code: string
  lang: CodeLang
  // Long lines break instead of scrolling: for JSON inside YAML.
  isWrapped?: boolean
}>()
const pieces = computed(() => codePieces(props.code, props.lang))

// A sample wider than its box scrolls with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <pre ref="box" class="code-sample" :class="{ 'code-sample--wrapped': isWrapped }" :tabindex="isScrollable ? 0 : undefined"><span v-for="(piece, i) in pieces" :key="i" :class="piece.kind && `code-sample__${piece.kind}`">{{ piece.text }}</span></pre>
</template>

<style scoped>
.code-sample {
  margin: 0;
  padding: 18px;
  overflow-x: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  tab-size: 4;
  color: theme('colors.code.text');
}

.code-sample--wrapped {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.code-sample__comment { color: theme('colors.code.comment'); }
.code-sample__string { color: theme('colors.code.string'); }
.code-sample__keyword { color: theme('colors.code.keyword'); }
.code-sample__prompt { color: theme('colors.code.prompt'); user-select: none; }

.code-sample:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

@media (max-width: 767px) {
  .code-sample {
    padding: 14px;
    font-size: 12px;
  }
}
</style>
