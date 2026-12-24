<script setup lang="ts">
import type { PageView } from '~/data/html-pages-demo'
import { FRAME_SANDBOX, frameDocument, withoutScripts } from '~/shared/lib/html-pages/page'

// A page in the frame of the app: scripts run only when it is opened, and it
// never gets the origin of this site. The parent sets the height.
const props = defineProps<{ html: string, view: PageView, title: string }>()

const isOpen = computed(() => props.view === 'open')
const doc = computed(() => frameDocument(isOpen.value || !props.html ? props.html : withoutScripts(props.html)))
</script>

<template>
  <!-- A new frame for a new page: a sandbox counts from the next load on, and
       changing srcdoc would add a step to the browser's history. -->
  <iframe
    :key="`${view}:${html}`"
    class="page-frame"
    :class="{ 'page-frame--still': !isOpen }"
    :sandbox="FRAME_SANDBOX[view]"
    :srcdoc="doc"
    :title="title"
    :tabindex="isOpen ? undefined : -1"
    referrerpolicy="no-referrer"
  />
</template>

<style scoped>
.page-frame {
  display: block;
  width: 100%;
  border: 0;
  background: #fff;
  color-scheme: light;
}

.page-frame--still {
  pointer-events: none;
}

/* Not :focus-visible: the browser does not match it while the focus is inside the page. */
.page-frame:focus {
  outline: 2px solid theme('colors.accent.strong');
  outline-offset: -2px;
}
</style>
