<script setup lang="ts">
import { fileName, type Frame } from './debugger'

// Who called whom; a click shows the code and the variables of that frame.
defineProps<{ frames: Frame[] }>()
const model = defineModel<number>({ required: true })
</script>

<template>
  <section class="stack">
    <h2 class="debug-side__title">Call stack <span>{{ frames.length }}</span></h2>
    <ol>
      <li v-for="(frame, i) in frames" :key="frames.length - i">
        <button type="button" :aria-current="i === model ? 'true' : undefined" @click="model = i">
          <b>{{ frame.where }}</b><span>{{ fileName(frame.file) }}:{{ frame.line }}</span>
        </button>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.stack ol {
  margin: 0;
  padding: 4px 0;
  list-style: none;
}

.stack button {
  display: block;
  width: 100%;
  padding: 5px 12px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 18px;
  text-align: left;
}

.stack button:hover { background: var(--xd-line); }
.stack button[aria-current] { background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 12px) no-repeat, var(--info-bg); }

.stack button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.stack b {
  display: block;
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
}

.stack button span {
  font-size: 11px;
  color: var(--xd-muted);
}

@media (max-width: 767px) {
  .stack button {
    min-height: 48px;
  }
}
</style>
