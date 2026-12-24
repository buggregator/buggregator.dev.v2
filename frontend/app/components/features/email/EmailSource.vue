<script setup lang="ts">
import { htmlPieces } from '~/shared/lib/email/mail-html'

// The HTML of a mail with its tags in colour. A long one shows its start.
const props = defineProps<{ html: string }>()

const MAX_LENGTH = 9000
const pieces = computed(() => htmlPieces(props.html.slice(0, MAX_LENGTH)))
const restKb = computed(() => Math.round((props.html.length - MAX_LENGTH) / 1024))
</script>

<template>
  <pre class="email-source"><span v-for="(piece, i) in pieces" :key="i" :class="piece.kind && `email-source__${piece.kind}`">{{ piece.text }}</span><span v-if="restKb > 0" class="email-source__rest">{{ `\n\n… ${restKb} KB more` }}</span></pre>
</template>

<style scoped>
.email-source__tag { color: var(--code-key); }
.email-source__attribute { color: theme('colors.code.number'); }
.email-source__value { color: theme('colors.code.string'); }
.email-source__rest { color: theme('colors.code.comment'); }
</style>
