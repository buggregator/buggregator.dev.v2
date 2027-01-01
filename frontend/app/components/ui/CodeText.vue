<script setup lang="ts">
import { type CodeKind, codePieces, type CodeLang, type CodePiece } from '~/shared/lib/code/code-pieces'

// Code in the colours of the brand book, as text: `code` with its language, or
// pieces that are cut already. The parent owns the <pre>. `breaksAtSlash`: a
// long address in a wrapped line breaks after a slash, not inside a word.
const props = defineProps<({ code: string, lang: CodeLang, pieces?: undefined } | { pieces: CodePiece[], code?: undefined, lang?: undefined }) & { breaksAtSlash?: boolean }>()
const all = computed(() => props.pieces ?? codePieces(props.code!, props.lang!))
const COLOUR: Partial<Record<CodeKind, string>> = {
  comment: 'text-code-comment',
  string: 'text-code-string',
  keyword: 'text-code-keyword',
  name: 'text-code-number',
  number: 'text-code-number',
  prompt: 'text-code-prompt select-none',
}
</script>

<template>
  <component :is="p.isMarked ? 'mark' : 'span'" v-for="(p, i) in all" :key="i" :class="p.kind && COLOUR[p.kind]"><template v-if="breaksAtSlash"><template v-for="(part, j) in p.text.split(/(?<=\w\/)/)" :key="j"><wbr v-if="j">{{ part }}</template></template><template v-else>{{ p.text }}</template></component>
</template>
