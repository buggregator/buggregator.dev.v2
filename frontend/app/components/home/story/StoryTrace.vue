<script setup lang="ts">
import { GAVE_UP_MS, onAxis, spanLength, STORY_SPANS } from '~/data/home-story'

// Step 2: the waterfall. The dashed line is the moment checkout stopped waiting.
const { t } = useI18n()
</script>

<template>
  <div class="story-app">
    <div class="story-app__head">
      <span class="home-tag">http.server</span><span class="home-tag home-tag--error">request 5148 ms</span><span class="home-tag">trace 6.3 s</span>
    </div>
    <div class="story-trace" :style="{ '--cut': onAxis(GAVE_UP_MS) / 100 }">
      <div class="story-trace__row story-trace__axis" aria-hidden="true">
        <span />
        <span class="story-trace__track"><em v-for="s in [0, 2, 4]" :key="s" :style="{ left: `${onAxis(s * 1000)}%` }">{{ s }} s</em></span>
      </div>
      <div v-for="span in STORY_SPANS" :key="span.name" class="story-trace__row" :class="`is-${span.kind}`">
        <span class="story-trace__name"><b>{{ span.service }}</b>{{ span.name }}</span>
        <span class="story-trace__track">
          <i :style="{ left: `${onAxis(span.from)}%`, width: `${Math.max(0.6, onAxis(span.to - span.from))}%` }" />
        </span>
        <em :class="{ 'is-failed': span.isError }">{{ spanLength(span) }}</em>
      </div>
      <div class="story-trace__cut"><span>{{ t('home.story.gaveUp') }}, 5.05 s</span></div>
    </div>
  </div>
</template>

<style scoped>
.story-trace {
  --name: 300px;
  --time: 64px;

  position: relative;
  margin-top: 16px;
}

.story-trace__row {
  display: grid;
  grid-template-columns: var(--name) minmax(0, 1fr) var(--time);
  align-items: center;
  min-height: 36px;
  border-top: 1px solid var(--app-bar);
  font-family: var(--font-mono);
  font-size: 12.5px;
}

.story-trace__axis {
  min-height: 22px;
  border: 0;
}

.story-trace__name {
  overflow: hidden;
  padding-right: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.story-trace__name b {
  margin-right: 9px;
  font-weight: 400;
  color: var(--app-dim);
}

.story-trace em {
  font-style: normal;
  text-align: right;
  color: #d1d5db;
}

.story-trace .is-failed {
  color: var(--err);
}

.story-trace__track {
  position: relative;
  display: block;
  height: 16px;
}

.story-trace__track i {
  position: absolute;
  top: 1px;
  height: 14px;
  border-radius: 3px;
  background: #a78bfa;
}

.is-client .story-trace__track i { background: #7fb0ea; }
.is-provider .story-trace__track i { background: #e76624; }
.is-provider { background: rgba(231, 102, 36, 0.1); }
.story-trace .is-provider em { color: #fdba74; }

.story-trace__axis em {
  position: absolute;
  font-size: 11.5px;
  color: var(--app-dim);
}

.story-trace__cut {
  position: absolute;
  top: 0;
  bottom: -6px;
  left: calc(var(--name) + (100% - var(--name) - var(--time)) * var(--cut));
  border-left: 2px dashed var(--err);
  pointer-events: none;
}

.story-trace__cut span {
  position: absolute;
  top: 0;
  right: 8px;
  padding: 0 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  color: #fda4af;
  background: var(--app-bg);
}

/* The bars grow each time the step is opened. */
.is-on .story-trace__track i {
  transform-origin: left;
  animation: grow 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes grow {
  from { transform: scaleX(0); }
}

@media (max-width: 1199px) {
  .story-trace { --name: 200px; }
  .story-trace__name b { display: none; }
}

@media (max-width: 767px) {
  .story-trace {
    --name: 0px;
    --time: 58px;

    padding-top: 20px;
  }

  .story-trace__row {
    grid-template-columns: minmax(0, 1fr) var(--time);
    row-gap: 2px;
    padding: 6px 0;
  }

  .story-trace__name {
    grid-column: 1 / 3;
    font-size: 12px;
  }

  .story-trace__name b { display: inline; }
  .story-trace__axis > span:first-child { display: none; }
  .story-trace__cut { top: 20px; }

  .story-trace__cut span {
    top: -20px;
    right: -40px;
  }
}
</style>
