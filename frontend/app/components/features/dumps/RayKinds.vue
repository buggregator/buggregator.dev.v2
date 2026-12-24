<script setup lang="ts">
import PhpText from './PhpText.vue'
import RayKindCard from './RayKindCard.vue'
import ScrollBox from './ScrollBox.vue'
import { RAY_KINDS, type RayKindId } from '~/data/dumps-demo'

// Five kinds of ray() calls and one panel. All panels lie in the same cell,
// so it is as high as the highest and nothing under it moves.
const shown = ref<RayKindId>('exception')
</script>

<template>
  <div class="ray-kinds">
    <div class="ray-kinds__list" role="group" aria-label="Kinds of Ray calls">
      <button v-for="{ id, label, code } in RAY_KINDS" :key="id" type="button" :aria-pressed="shown === id" @click="shown = id">
        <b>{{ label }}</b><PhpText class="ray-kinds__call" :code="code.split('\n')[0]!" />
      </button>
    </div>
    <div class="ray-kinds__panel" aria-live="polite">
      <div v-for="{ id, label, code, text } in RAY_KINDS" :key="id" class="ray-kinds__kind" :class="{ 'ray-kinds__kind--off': shown !== id }">
        <ScrollBox class="ray-kinds__code" :label="`Code: ${label}`"><PhpText :code="code" /></ScrollBox>
        <RayKindCard :kind="id" />
        <p>{{ text }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ray-kinds {
  display: grid;
  grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.ray-kinds__list {
  display: grid;
  gap: 8px;
}

.ray-kinds__list button {
  overflow: hidden;
  padding: 12px 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 11px;
  background: theme('colors.landing-surface');
  text-align: left;
}

.ray-kinds__list button:hover {
  background: theme('colors.landing-elevated');
}

.ray-kinds__list button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.ray-kinds__list button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.ray-kinds__list b {
  display: block;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.6;
}

.ray-kinds__call {
  display: block;
  overflow: hidden;
  font-size: 12.5px;
  line-height: 1.6;
  text-overflow: ellipsis;
}

.ray-kinds__panel {
  display: grid;
  min-height: 404px;
  padding: 18px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.ray-kinds__kind {
  grid-area: 1 / 1;
  min-width: 0;
}

.ray-kinds__kind--off {
  visibility: hidden;
}

.ray-kinds__code {
  margin-bottom: 14px;
  padding: 14px 16px;
  border-radius: 9px;
  background: theme('colors.code.bg');
  font-size: 13px;
  line-height: 1.7;
}

.ray-kinds__kind > p {
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1199px) {
  .ray-kinds {
    grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
  }
}

@media (max-width: 899px) {
  .ray-kinds {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .ray-kinds__panel {
    min-height: 0;
    padding: 12px;
  }

  .ray-kinds__code {
    font-size: 12px;
  }
}
</style>
