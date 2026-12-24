<script setup lang="ts">
import { codePieces } from '~/shared/lib/code/code-pieces'
import type { LitLine } from './runs'

// PHP to read, not to copy: the lines that matter are lit from edge to edge.
const props = defineProps<{ lines: LitLine[], label: string }>()
const rows = computed(() => props.lines.map(line => ({ isLit: line.isLit, pieces: codePieces(line.text, 'php') })))

// Lines wider than the box scroll with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div ref="box" class="lit-code" role="region" :aria-label="label" :tabindex="isScrollable ? 0 : undefined">
    <div class="lit-code__sheet">
      <div v-for="(row, i) in rows" :key="i" class="lit-code__line" :class="{ 'lit-code__line--lit': row.isLit }"><span v-for="(piece, j) in row.pieces" :key="j" :class="piece.kind && `lit-code__${piece.kind}`">{{ piece.text }}</span></div>
    </div>
  </div>
</template>

<style scoped>
.lit-code {
  --line-padding: 18px;

  padding: 14px 0;
  overflow-x: auto;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.75;
  color: theme('colors.code.text');
}

.lit-code:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.lit-code__sheet {
  width: max-content;
  min-width: 100%;
}

.lit-code__line {
  padding: 0 var(--line-padding);
  white-space: pre;
}

.lit-code__line--lit {
  background: #1c3354;
  color: #fff;
}

.lit-code__comment { color: theme('colors.code.comment'); }
.lit-code__string { color: theme('colors.code.string'); }
.lit-code__keyword { color: theme('colors.code.keyword'); }

@media (max-width: 599px) {
  .lit-code {
    --line-padding: 14px;

    padding: 12px 0;
    font-size: 12px;
  }
}
</style>
