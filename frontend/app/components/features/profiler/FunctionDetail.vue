<script setup lang="ts">
import { formatCallTime, formatCount, formatMs, type Bar } from './profile'

// The function chosen in the flame chart, in the run that is shown.
const props = defineProps<{
  name: string
  // None: the function is not in this run.
  bar?: Bar
  total: number
}>()

const share = computed(() => props.bar ? `${(props.bar.ms / props.total * 100).toFixed(1)} %` : '')
</script>

<template>
  <article class="function" aria-live="polite">
    <h2>{{ name }}</h2>
    <dl v-if="bar">
      <div><dt>Wall time</dt><dd>{{ formatMs(bar.ms) }} <small>{{ share }}</small></dd></div>
      <div><dt>Its own time</dt><dd>{{ formatMs(bar.own) }}</dd></div>
      <div><dt>Calls</dt><dd>{{ formatCount(bar.calls) }}</dd></div>
      <div><dt>One call</dt><dd>{{ formatCallTime(bar.ms, bar.calls) }}</dd></div>
      <div v-if="bar.caller"><dt>Called by</dt><dd>{{ bar.caller }}</dd></div>
    </dl>
    <p v-else>Not called in this run.</p>
  </article>
</template>

<style scoped>
/* The heights: as with all five lines, so the page does not jump. */
.function {
  min-width: 0;
  min-height: 208px;
  padding: 16px 20px 14px;
  font-size: 14px;
  line-height: 1.6;
}

.function h2 {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  font-variant-ligatures: none;
}

.function dl {
  margin: 8px 0 0;
}

.function dl div {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 3.5px 0;
}

.function dt,
.function p {
  color: theme('colors.on-dark.secondary');
}

.function dd {
  margin: 0;
  overflow-wrap: anywhere;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.function small {
  font-size: 13px;
  font-weight: 400;
  color: var(--text-2);
}

.function p {
  margin-top: 8px;
}

@media (max-width: 1199px) {
  .function {
    min-height: 91px;
  }

  .function dl {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 28px;
  }

  .function dl div {
    gap: 8px;
  }
}

@media (max-width: 767px) {
  .function {
    min-height: 189px;
    padding: 14px;
  }
}
</style>
