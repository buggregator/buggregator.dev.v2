<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import type { CodeLine } from './checkout-story'

// PHP with its line numbers, as in a stack frame: the thrown line is marked,
// a line may carry a note.
defineProps<{ lines: CodeLine[], label: string, size?: 'large' }>()

// Lines wider than the box scroll with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div ref="box" class="code-lines" :class="{ 'code-lines--large': size === 'large' }" role="region" :aria-label="label" :tabindex="isScrollable ? 0 : undefined">
    <div class="code-lines__sheet">
      <div v-for="row in lines" :key="row.no" class="code-lines__line" :class="row.tone && `code-lines__line--${row.tone}`">
        <span class="code-lines__no">{{ row.no }}</span><CodeText :code="row.text" lang="php" /><em v-if="row.note">{{ row.note }}</em>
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
  background: var(--code-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 23px;
  color: var(--text-2);
}

.code-lines:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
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
  color: var(--text-3);
  user-select: none;
}

/* One lit line: the thrown one, or the wrong one where both are shown. */
.code-lines__line--thrown,
.code-lines__line--wrong {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
  color: var(--text);
}

.code-lines__sheet:has(.code-lines__line--wrong) .code-lines__line--thrown {
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--line-strong);
}

.code-lines__line--fixed { background: var(--ok-bg); }

.code-lines__line--thrown .code-lines__no { color: var(--text); }
.code-lines__line--wrong .code-lines__no,
.code-lines__line--fixed .code-lines__no { color: var(--text-2); }

.code-lines em {
  margin-left: 22px;
  padding: 3px 8px;
  border-radius: 4px;
  background: var(--surface-2);
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-style: normal;
  font-weight: 500;
  color: var(--text);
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
