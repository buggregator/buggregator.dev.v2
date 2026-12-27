<script setup lang="ts">
import { type VideoChapter, videoLength } from '~/data/feature-videos'

// The chapters of a tip's video: plain links to `?t=`, so one can be shared or
// opened in a new tab; a plain click also plays from there.
defineProps<{ chapters: VideoChapter[] }>()
const emit = defineEmits<{ pick: [second: number] }>()

const onClick = (e: MouseEvent, second: number) => {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) emit('pick', second)
}
</script>

<template>
  <nav class="tip-chapters" aria-labelledby="chapters">
    <h2 id="chapters">Chapters</h2>
    <ol>
      <li v-for="c in chapters" :key="c.start">
        <NuxtLink :to="{ query: { t: c.start } }" replace @click="onClick($event, c.start)">
          <span class="tip-chapters__time">{{ videoLength(c.start) }}</span>
          <span>{{ c.title }}</span>
        </NuxtLink>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.tip-chapters {
  margin-top: 40px;
}

.tip-chapters h2 {
  margin-bottom: 12px;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.3;
}

.tip-chapters ol {
  columns: 2;
  column-gap: 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tip-chapters li {
  break-inside: avoid;
}

.tip-chapters a {
  display: flex;
  gap: 14px;
  align-items: baseline;
  padding: 7px 0;
  color: var(--text-2);
  text-decoration: none;
}

.tip-chapters a:hover {
  color: var(--text);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.tip-chapters__time {
  min-width: 2.6em;
  font-family: var(--font-mono);
  font-size: 15px;
  color: var(--link);
}

@media (max-width: 767px) {
  .tip-chapters ol {
    columns: 1;
  }

  .tip-chapters a {
    align-items: center;
    min-height: 44px;
  }
}
</style>
