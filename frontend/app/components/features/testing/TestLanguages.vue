<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import { LANGUAGE_SAMPLES } from '~/data/testing-code'

// The same test in four languages, and what each prints about the failed job.
const TABS = LANGUAGE_SAMPLES.map(({ id, label, lang, code }) => ({ id, label, lang, code }))
const active = ref(TABS[0]!.id)
const output = computed(() => LANGUAGE_SAMPLES.find(s => s.id === active.value)!.output)
</script>

<template>
  <div class="languages">
    <CodeTabs :tabs="TABS" label="Language" @pick="active = $event" />
    <div class="languages__output">
      <h3>What the failed test prints</h3>
      <pre class="languages__box" aria-live="polite">{{ output }}</pre>
      <p>The message names the error, and the id opens it in Buggregator. There you see the stack trace of the job.</p>
    </div>
  </div>
</template>

<style scoped>
.languages {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.languages__output h3 {
  margin: 12px 0 14px;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.35;
}

.languages__box {
  min-height: 150px;
  margin: 0;
  padding: 18px;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.languages__output p {
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 767px) {
  .languages__box {
    padding: 14px;
    font-size: 12px;
  }
}

@media (max-width: 1199px) {
  .languages {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
