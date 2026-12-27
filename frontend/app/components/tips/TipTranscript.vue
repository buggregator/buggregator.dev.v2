<script setup lang="ts">
import type { VideoChapter } from '~/data/feature-videos'

// Every word of a tip's video, a paragraph per chapter.
defineProps<{ chapters: VideoChapter[] }>()
</script>

<template>
  <div class="tip-transcript">
    <p v-for="c in chapters" :key="c.start"><strong>{{ c.title }}.</strong> {{ c.text }}</p>
  </div>
</template>

<style scoped>
.tip-transcript {
  display: grid;
  gap: 14px;
  font-size: 17px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: var(--text-2);
}

.tip-transcript strong {
  font-weight: 600;
  color: var(--text);
}
</style>
