<script setup lang="ts">
import { previewDocument } from '~/shared/lib/email/mail-html'

// A mail drawn at the width of a mail client and scaled to its box, which
// sets the size. No script and no link of the mail works inside. The scale is
// pure CSS, so the mail of the server's HTML is right before any script runs.
const props = defineProps<{
  html: string
  // Width the mail believes it has, in px: its own media query does the rest.
  width: number
  title: string
}>()

const doc = computed(() => previewDocument(props.html))
</script>

<template>
  <div class="email-frame">
    <!-- A new frame for a new mail: changing srcdoc would add a step to the browser's history. -->
    <iframe :key="html" sandbox="" :srcdoc="doc" :title="title" :style="{ '--mail-width': `${width}px` }" />
  </div>
</template>

<style scoped>
.email-frame {
  position: relative;
  overflow: hidden;
  background: #f5f0e6;
  container-type: size;
}

.email-frame iframe {
  /* tan(atan2(a, b)) is a / b as a plain number. */
  --mail-scale: tan(atan2(100cqw, var(--mail-width)));

  position: absolute;
  top: 0;
  left: 0;
  width: var(--mail-width);
  max-width: none;
  height: calc(100cqh / var(--mail-scale));
  border: 0;
  background: #f5f0e6;
  color-scheme: light;
  transform: scale(var(--mail-scale));
  transform-origin: 0 0;
}

.email-frame iframe:focus-visible {
  outline: 2px solid theme('colors.accent.strong');
  outline-offset: -2px;
}
</style>
