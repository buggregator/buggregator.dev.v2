<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
import { onAxis, spanLength, STORY_SPANS } from '~/data/home-story'

// Step 2: the waterfall. The dashed line is the moment checkout stopped waiting.
const { t } = useI18n()
</script>

<template>
  <HomeWindow class="pane" address="POST /api/checkout">
    <div class="in">
      <div class="row"><span class="tag">http.server</span><span class="tag err">request 5148 ms</span><span class="tag">trace 6.3 s</span></div>
      <div class="water">
        <div v-for="span in STORY_SPANS" :key="span.name" :class="{ client: span.kind !== 'server' }">
          <span><b>{{ span.service }}</b>{{ span.name }}</span>
          <span><i :style="{ '--f': onAxis(span.from), '--w': onAxis(span.to - span.from) }" /></span>
          <em>{{ spanLength(span) }}</em>
        </div>
        <div class="cut axis" aria-hidden="true"><span v-for="s in [0, 2, 4]" :key="s" :style="{ left: `${onAxis(s * 1000)}%` }">{{ s }} s</span></div>
        <div class="cut"><span>{{ t('home.story.gaveUp') }}, 5.05 s</span></div>
      </div>
    </div>
  </HomeWindow>
</template>

<style scoped>
/* The axis has the same place as the line, but is no line. */
.water .axis::before {
  display: none;
}

.water em {
  font-style: normal;
}

/* A phone is too narrow for the words under the line: they end at the edge. */
@container (max-width: 760px) {
  .in .water .cut span {
    right: 0;
    translate: none;
  }
}

/* The bars grow each time the step is opened. */
.is-on .water i {
  transform-origin: left;
  animation: grow 0.9s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes grow {
  from { transform: scaleX(0); }
}
</style>
