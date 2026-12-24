<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import { BROWSER_ENV, EVENT_SAMPLES, REVERB_ENV } from './samples'

// The two hosts of a Reverb app in one .env, and the event, which stays.
</script>

<template>
  <div class="env-hosts">
    <div>
      <h3>Laravel Reverb, .env</h3>
      <div class="env-hosts__file">
        <div class="env-hosts__part env-hosts__part--backend">
          <h4>Laravel sends to Buggregator</h4>
          <CodeSample :code="`BROADCAST_CONNECTION=reverb\n${REVERB_ENV}`" lang="env" />
        </div>
        <div class="env-hosts__part env-hosts__part--browser">
          <h4>The browser stays on Reverb</h4>
          <CodeSample :code="BROWSER_ENV" lang="env" />
          <p>Laravel’s installer writes <code>VITE_REVERB_HOST="${REVERB_HOST}"</code>. Leave it so, and the browser follows your backend to port 8000, where nothing speaks WebSocket.</p>
        </div>
      </div>
    </div>
    <div>
      <h3>Your event does not change</h3>
      <CodeTabs :tabs="EVENT_SAMPLES" label="Ways to broadcast" />
    </div>
  </div>
</template>

<style scoped>
.env-hosts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 36px;
}

.env-hosts h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.env-hosts__file {
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.env-hosts__part {
  padding: 14px 18px;
}

.env-hosts__part :deep(pre) {
  padding: 0;
}

.env-hosts__part--backend {
  background: rgba(96, 165, 250, 0.1);
}

.env-hosts__part--browser {
  border-top: 1px solid theme('colors.code.border');
  background: rgba(251, 191, 36, 0.09);
}

.env-hosts h4 {
  margin-bottom: 5px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
}

.env-hosts__part p {
  margin-top: 7px;
  font-size: 13.5px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.env-hosts__part p code {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
}

@media (max-width: 899px) {
  .env-hosts {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
