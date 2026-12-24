<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { STORY_LOGS } from '~/data/home-story'

// Step 3: six lines, one is the answer. «Errors only» hides it: that is the point.
const { t } = useI18n()
const isErrorsOnly = ref(false)
const levels = computed(() => [
  { value: false, label: t('home.story.allLevels') },
  { value: true, label: t('home.story.errorsOnly') },
])
const lines = computed(() => isErrorsOnly.value ? STORY_LOGS.filter(l => l.level === 'Error') : STORY_LOGS)
</script>

<template>
  <div>
    <SegmentedButtons v-model="isErrorsOnly" class="story-logs__levels" :options="levels" :label="t('home.story.level')" />
    <div class="story-app story-logs">
      <div v-for="line in lines" :key="line.time" class="story-logs__line" :class="[`is-${line.level.toLowerCase()}`, { 'is-answer': line.isAnswer }]">
        <time>{{ line.time }}</time><b>{{ line.level }}</b><span>{{ line.service }}</span><p>{{ line.text }}</p>
      </div>
      <p class="story-logs__hidden" aria-live="polite">{{ isErrorsOnly ? t('home.story.hidden') : '' }}</p>
    </div>
  </div>
</template>

<style scoped>
.story-logs__levels {
  margin-bottom: 12px;
}

.story-app.story-logs {
  min-height: 260px;
  padding: 0;
}

.story-logs__line {
  display: grid;
  grid-template-columns: 104px 50px 78px minmax(0, 1fr);
  gap: 10px;
  padding: 9px 18px;
  border-bottom: 1px solid var(--app-bar);
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.5;
  color: var(--app-text);
}

.story-logs__line time,
.story-logs__line span {
  color: var(--app-dim);
}

.story-logs__line b { font-weight: 500; }
.is-info b { color: var(--sky); }
.is-warn b { color: var(--warn); }
.is-error b { color: var(--err); }

.story-logs__line.is-answer {
  background: rgba(74, 222, 128, 0.13);
  box-shadow: inset 0 0 0 1px rgba(74, 222, 128, 0.55);
}

.story-logs__hidden:not(:empty) {
  padding: 14px 18px;
  font-size: 15px;
  color: #d1d5db;
}

@media (max-width: 767px) {
  .story-app.story-logs {
    min-height: 420px;
  }

  .story-logs__line {
    grid-template-columns: 96px 44px minmax(0, 1fr);
    gap: 3px 8px;
    padding: 9px 14px;
    font-size: 12.5px;
  }

  .story-logs__line p {
    grid-column: 1 / 4;
  }
}
</style>
