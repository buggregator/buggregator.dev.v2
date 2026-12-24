<script setup lang="ts">
import { codePieces } from '~/shared/lib/code/code-pieces'
import type { CodeLine } from './checkout-story'

// PHP with its line numbers, as in a stack frame: the thrown line is marked,
// a line may carry a note.
const props = defineProps<{ lines: CodeLine[], label: string, size?: 'large' }>()
const rows = computed(() => props.lines.map(line => ({ ...line, pieces: codePieces(line.text, 'php') })))

// Lines wider than the box scroll with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div ref="box" class="code-lines" :class="{ 'code-lines--large': size === 'large' }" role="region" :aria-label="label" :tabindex="isScrollable ? 0 : undefined">
    <div class="code-lines__sheet">
      <div v-for="row in rows" :key="row.no" class="code-lines__line" :class="row.tone && `code-lines__line--${row.tone}`">
        <span class="code-lines__no">{{ row.no }}</span><span v-for="(piece, i) in row.pieces" :key="i" :class="piece.kind && `code-lines__${piece.kind}`">{{ piece.text }}</span><em v-if="row.note">{{ row.note }}</em>
      </div>
    </div>
  </div>
</template>

<style scoped>
.code-lines {
  --line-padding: 14px;
  --number-width: 34px;

  padding: 8px 0;
  overflow-x: auto;
  background: #0d1420;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 23px;
  color: #d1d5db;
}

.code-lines:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.code-lines__sheet {
  min-width: max-content;
}

.code-lines__line {
  padding: 0 var(--line-padding);
  white-space: pre;
}

.code-lines__no {
  display: inline-block;
  width: var(--number-width);
  color: #8b95a5;
  user-select: none;
}

.code-lines__string { color: theme('colors.code.string'); }
.code-lines__keyword { color: #ff9b92; }

.code-lines__line--thrown {
  background: #1e3a75;
  color: #fff;
}

.code-lines__line--wrong { background: #451a25; }
.code-lines__line--fixed { background: #12351f; }

.code-lines__line--thrown .code-lines__no { color: #dbeafe; }
.code-lines__line--wrong .code-lines__no,
.code-lines__line--fixed .code-lines__no { color: #d1d5db; }

.code-lines em {
  margin-left: 22px;
  padding: 3px 8px;
  border-radius: 4px;
  background: #3b4558;
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-style: normal;
  font-weight: 500;
  color: #fff;
}

.code-lines--large {
  --line-padding: 22px;
  --number-width: 46px;

  padding: 14px 0;
  font-size: 15px;
  line-height: 30px;
}

@media (max-width: 639px) {
  .code-lines--large {
    --line-padding: 12px;
    --number-width: 32px;

    font-size: 12.5px;
    line-height: 26px;
  }

  .code-lines em {
    margin-left: 12px;
  }
}
</style>
