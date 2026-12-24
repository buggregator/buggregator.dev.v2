<script setup lang="ts">
import CodeRows from '~/components/ui/CodeRows.vue'
import { codePieces, markPieces, pieceRows, type CodeLang } from '~/shared/lib/code/code-pieces'

// Highlighted code as text, never as HTML. A box around it: CodeTabs, or `.cmd`.
const props = defineProps<{
  code: string
  lang: CodeLang
  // The part to look at; its look is set with --mark-color and --mark-bg.
  mark?: string
  // The line the sample is for, by a few words of it: lit, one in a box.
  hit?: string
  // Long lines break instead of scrolling: for JSON inside YAML.
  isWrapped?: boolean
}>()
const rows = computed(() => {
  const all = codePieces(props.code, props.lang)
  return pieceRows(props.mark ? markPieces(all, props.mark) : all)
})
const hitRow = computed(() => (props.hit ? props.code.split('\n').findIndex(l => l.includes(props.hit!)) : undefined))

// A sample wider than its box scrolls with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <pre ref="box" class="code-sample" :class="{ 'code-sample--wrapped': isWrapped, 'has-more': canScrollRight }" :tabindex="isScrollable ? 0 : undefined"><CodeRows :rows="rows" :hit="hitRow" class="code-sample__row" /></pre>
</template>

<style scoped>
.code-sample {
  margin: 0;
  padding: 16px 0;
  overflow-x: auto;
  scrollbar-width: none;
  font-family: var(--font-mono);
  font-size: 14.5px;
  font-variant-ligatures: none;
  line-height: 1.7;
  tab-size: 4;
  color: var(--code-text);
}

.code-sample :deep(.code-sample__row) {
  display: block;
  width: max-content;
  min-width: 100%;
  padding: 0 18px;
}

.code-sample :deep(.hit) {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.code-sample--wrapped {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.code-sample--wrapped :deep(.code-sample__row) {
  width: auto;
}

/* A line goes on past the edge: it fades out instead of being cut. */
.code-sample.has-more:not(:focus-visible) {
  mask-image: linear-gradient(to left, transparent, #000 48px);
}

.code-sample :deep(mark) {
  border-radius: 4px;
  background: var(--mark-bg, transparent);
  color: var(--mark-color, var(--code-key));
}

.code-sample:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

@media (max-width: 767px) {
  .code-sample {
    font-size: 13px;
  }

  .code-sample :deep(.code-sample__row) {
    padding: 0 14px;
  }
}
</style>
