<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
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
  <div class="logs">
    <SegmentedButtons v-model="isErrorsOnly" :options="levels" :label="t('home.story.level')" />
    <HomeWindow class="pane" address="trace 6.3 s">
      <div class="in">
        <div class="loglines">
          <div v-for="line in lines" :key="line.time" :class="[line.level, { hit: line.isAnswer }]">
            <time>{{ line.time }}</time><b>{{ line.level }}</b><span>{{ line.service }}</span><p>{{ line.text }}</p>
          </div>
        </div>
        <p class="small-note" aria-live="polite">{{ isErrorsOnly ? t('home.story.hidden') : '' }}</p>
      </div>
    </HomeWindow>
  </div>
</template>

<style scoped>
.logs {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.logs .pane {
  flex: 1;
  width: 100%;
}

.small-note:empty {
  padding: 0;
}

/* The phone keeps the height of the full list, so that nothing jumps. */
@container (max-width: 760px) {
  .logs .pane {
    min-height: 480px;
  }
}
</style>
