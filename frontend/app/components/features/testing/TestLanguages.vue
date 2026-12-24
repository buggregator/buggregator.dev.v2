<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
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
      <div class="languages__box" aria-live="polite"><CodeSample :code="output" lang="text" is-wrapped /></div>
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
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.languages__box {
  min-height: 150px;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.languages__output p {
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1199px) {
  .languages {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
