<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { Ending } from './story'

// The card over the code once the session is closed. The bar above the window
// says the same to a screen reader.
defineProps<{ ending: Ending }>()

const ANSWER = '{"order":"NW-20418","charged":11650,"payment":"pay_NW-20418"}'
const ENDS: Record<Ending, { title: string, text: string, answer?: string, isGood?: boolean }> = {
  'finished': { title: 'Finished.', text: 'The script ran to the end.', answer: ANSWER, isGood: true },
  'released': { title: 'Released.', text: 'The script runs on to the end without pausing again.', answer: ANSWER, isGood: true },
  'timed-out': { title: 'Released', text: 'after 10 minutes without a command.', answer: ANSWER },
  'stopped': { title: 'Ended.', text: 'The session was stopped. The browser gets an empty answer.' },
}
</script>

<template>
  <div class="session-end">
    <p><FeatureIcon v-if="ENDS[ending].isGood" name="check" /><b>{{ ENDS[ending].title }}</b> {{ ENDS[ending].text }}</p>
    <code v-if="ENDS[ending].answer"><CodeText :code="ENDS[ending].answer!" lang="json" /></code>
  </div>
</template>

<style scoped>
.session-end {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(400px, calc(100% - 32px));
  padding: 18px;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--xd-panel);
  box-shadow: var(--shadow-window);
  font-size: 14px;
  line-height: 1.5;
  transform: translate(-50%, -30%);
}

.session-end .feature-icon {
  margin-right: 5px;
  vertical-align: -3px;
  color: theme('colors.ok.DEFAULT');
}

.session-end code {
  display: block;
  margin-top: 8px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  color: var(--code-text);
}
</style>
