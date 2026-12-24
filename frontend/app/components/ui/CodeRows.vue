<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import type { CodePiece } from '~/shared/lib/code/code-pieces'

// Lines of a code box of the brand book, for a <pre class="rows"> or "code":
// Each line ends with a line break: a reader without CSS (search, an agent,
// reader mode) sees lines too. `hit` is the lit line. A class given to it goes to every line.
defineOptions({ inheritAttrs: false })
defineProps<{ rows: CodePiece[][], hit?: number }>()
</script>

<template>
  <span v-for="(row, i) in rows" :key="i" v-bind="$attrs" :class="{ hit: hit === i }"><CodeText v-if="row.length" :pieces="row" />{{ '\n' }}</span>
</template>
