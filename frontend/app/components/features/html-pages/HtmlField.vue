<script setup lang="ts">
import { pagePieces } from '~/shared/lib/html-pages/page-pieces'

// The HTML the visitor types, in the colours of code: the coloured text lies
// under a textarea whose own letters are transparent and scrolls with it. A
// page too long to colour at every key stays plain.
const html = defineModel<string>({ required: true })
defineProps<{ label: string }>()

const MAX_COLOURED = 40_000
const isColoured = computed(() => html.value.length <= MAX_COLOURED)
const pieces = computed(() => isColoured.value ? pagePieces(html.value) : [])

const field = ref<HTMLTextAreaElement | null>(null)
const colours = ref<HTMLElement | null>(null)

function follow() {
  if (!field.value || !colours.value) return
  colours.value.scrollTop = field.value.scrollTop
  colours.value.scrollLeft = field.value.scrollLeft
}

watch(html, follow, { flush: 'post' })
defineExpose({ toTop: () => { if (field.value) field.value.scrollTop = 0 } })
</script>

<template>
  <div class="html-field">
    <pre v-if="isColoured" ref="colours" class="html-field__text" aria-hidden="true"><span v-for="(piece, i) in pieces" :key="i" :class="piece.kind && `html-field__${piece.kind}`">{{ piece.text }}</span>{{ '\n' }}</pre>
    <textarea
      ref="field"
      v-model="html"
      class="html-field__text"
      :class="{ 'html-field__text--clear': isColoured }"
      :aria-label="label"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      @scroll="follow"
    />
  </div>
</template>

<style scoped>
.html-field {
  position: relative;
  height: 452px;
  background: theme('colors.code.bg');
}

.html-field__text {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 14px 18px;
  overflow: auto;
  border: 0;
  background: none;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.62;
  color: theme('colors.code.text');
  white-space: pre;
  resize: none;
  tab-size: 2;
  scrollbar-width: thin;
  scrollbar-color: theme('colors.landing-border-hover') transparent;
}

/* Its bars take the same room as those of the field, but are not seen. */
pre.html-field__text {
  scrollbar-color: transparent transparent;
}

.html-field__text--clear {
  color: transparent;
  caret-color: theme('colors.on-dark.primary');
}

.html-field__text:focus {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.html-field__keyword { color: theme('colors.code.keyword'); }
.html-field__name,
.html-field__number { color: theme('colors.code.number'); }
.html-field__string { color: theme('colors.code.string'); }
.html-field__comment { color: theme('colors.code.comment'); }

@media (max-width: 899px) {
  .html-field {
    height: 300px;
  }
}

/* 16 px: iOS does not zoom into the field. */
@media (max-width: 767px) {
  .html-field__text {
    padding: 12px;
    font-size: 16px;
    line-height: 1.5;
  }
}
</style>
