<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { PAGE_QUERIES, WEEK_OF_PAGES } from '~/data/html-pages-demo'
import { isFound, queryWords } from '~/shared/lib/html-pages/search'
import HitText from './HitText.vue'

// A week of pages and the search over them, by the rule of the server.
const query = ref('order today')
const words = computed(() => queryWords(query.value))
const pages = computed(() => WEEK_OF_PAGES.map(page => ({ ...page, isFound: isFound(page, words.value) })))

const summary = computed(() => {
  const count = pages.value.filter(p => p.isFound).length
  if (!words.value.length) return `${WEEK_OF_PAGES.length} pages`
  if (count) return `${count} of ${WEEK_OF_PAGES.length} pages`
  return words.value.join(' ') === 'function'
    ? 'Nothing. Each of the seven pages has a function in its script, and scripts are not searched.'
    : 'No page has all these words.'
})
</script>

<template>
  <div>
    <div class="page-search">
      <label class="page-search__field">
        <FeatureIcon name="search" />
        <input v-model="query" type="search" aria-label="Search the pages" autocomplete="off" spellcheck="false" maxlength="40">
      </label>
      <button v-for="q in PAGE_QUERIES" :key="q" type="button" :aria-pressed="query === q" @click="query = q">{{ q }}</button>
    </div>
    <ul class="page-week">
      <li v-for="page in pages" :key="`${page.day} ${page.title}`" :class="{ 'is-missed': !page.isFound }" :aria-hidden="page.isFound ? undefined : true">
        <span class="page-week__day">{{ page.day }}</span>
        <h3><HitText :text="page.title" :words="page.isFound ? words : []" /></h3>
        <p><HitText :text="page.text" :words="page.isFound ? words : []" /></p>
      </li>
    </ul>
    <p class="page-search__summary" aria-live="polite">{{ summary }}</p>
  </div>
</template>

<style scoped>
.page-search {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.page-search__field {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  align-items: center;
  width: 340px;
  height: 46px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.code.bg');
  color: theme('colors.on-dark.secondary');
}

.page-search__field:hover {
  border-color: #566072;
}

.page-search__field:focus-within {
  outline: 2px solid theme('colors.accent.DEFAULT');
}

.page-search__field input {
  flex: 1;
  min-width: 0;
  height: 42px;
  border: 0;
  outline: 0;
  background: none;
  font-size: 16px;
  color: #fff;
}

.page-search button {
  min-height: 38px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-surface');
  font-size: 14px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.page-search button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.page-search button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.page-search button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.page-week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 12px;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

.page-week li {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 190px;
  padding: 14px 13px;
  border-radius: 10px;
  background: #fff;
  color: #1c2430;
  transition: opacity 150ms ease;
}

.page-week .is-missed {
  filter: grayscale(1);
  opacity: 0.2;
}

.page-week__day {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.6;
  color: #5a6474;
}

.page-week h3 {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}

.page-week p {
  font-size: 13px;
  line-height: 1.45;
  color: #48525f;
  overflow-wrap: anywhere;
}

.page-search__summary {
  min-height: 26px;
  margin-top: 16px;
  font-size: 16px;
  font-weight: 600;
}

@media (max-width: 1239px) {
  .page-week {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .page-search__field {
    width: 100%;
  }

  .page-search button {
    flex: 1 1 28%;
    min-height: 44px;
  }

  .page-week {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .page-week li {
    min-height: 172px;
    padding: 12px 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .page-week li {
    transition: none;
  }
}
</style>
