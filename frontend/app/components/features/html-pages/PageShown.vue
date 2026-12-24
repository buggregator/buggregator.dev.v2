<script setup lang="ts">
import type { PageView } from '~/data/html-pages-demo'
import PageFrame from './PageFrame.vue'

// What Buggregator makes of the page: its head line, and the page itself,
// opened or as a card of the feed.
defineProps<{
  html: string
  title: string
  size: string
  // Set for a page too long for a picture: the card shows these words instead.
  cardText: string
}>()

const view = defineModel<PageView>('view', { required: true })

const box = ref<HTMLElement | null>(null)

// The link is gone once the page is open: the keyboard goes on in the page.
async function open() {
  view.value = 'open'
  await nextTick()
  box.value?.querySelector('iframe')?.focus()
}
</script>

<template>
  <div ref="box" class="page-shown" :class="`page-shown--${view}`">
    <div class="page-shown__head">
      <span class="page-shown__type">HTML</span>
      <b>{{ title }}</b>
      <span class="page-shown__size">{{ size }}</span>
    </div>
    <p v-if="cardText" class="page-shown__text">{{ cardText }}</p>
    <PageFrame v-else class="page-shown__frame" :html="html" :view="view" title="Your page" />
    <button v-if="view === 'feed' && html" type="button" class="page-shown__open" @click="open">Open the page</button>
  </div>
</template>

<style scoped>
.page-shown {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  background: var(--code-bg);
}

.page-shown__head {
  display: flex;
  gap: 9px;
  align-items: center;
  min-width: 0;
  font-size: 14px;
  color: var(--text-3);
}

.page-shown__head b {
  overflow: hidden;
  font-weight: 600;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.page-shown__type,
.page-shown__size {
  flex: none;
  font-family: "JetBrains Mono", monospace;
}

.page-shown__type {
  padding: 2px 7px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: theme('colors.code.text');
}

.page-shown__size {
  margin-left: auto;
  font-size: 12.5px;
}

.page-shown__frame {
  flex: 1 0 430px;
  border-radius: 8px;
}

.page-shown--feed .page-shown__frame {
  flex: none;
  height: 256px;
}

.page-shown__text {
  font-size: 14.5px;
  line-height: 1.6;
  color: var(--text-2);
  overflow-wrap: anywhere;
}

.page-shown__open {
  align-self: flex-start;
  min-height: 32px;
  border-radius: 4px;
  font-size: 13.5px;
  font-weight: 500;
  color: theme('colors.accent.hover');
}

.page-shown__open:hover {
  text-decoration: underline;
}

.page-shown__open:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

@media (max-width: 899px) {
  .page-shown__frame {
    flex: none;
    height: 470px;
  }
}

@media (max-width: 767px) {
  .page-shown {
    padding: 12px;
  }

  .page-shown--open .page-shown__frame {
    height: 440px;
  }

  .page-shown__open {
    min-height: 44px;
  }
}
</style>
