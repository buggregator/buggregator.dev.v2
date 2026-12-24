<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CAPTURED_AT } from '~/data/http-dumps-demo'
import StatusCode from '~/components/features/page/StatusCode.vue'
import type { SentReplay } from './useReplay'

// What was sent, newest first, down to the webhook itself.
defineProps<{ log: SentReplay[] }>()
</script>

<template>
  <div class="replay-log">
    <h2>One webhook, sent as often as you like</h2>
    <ol>
      <li v-for="{ id, name, status } in log" :key="id">
        <FeatureIcon name="refresh" /><span>You sent it {{ name }}</span><StatusCode :status="status" />
      </li>
      <li>
        <FeatureIcon name="http-dump" /><span>The provider's webhook came in</span><time>{{ CAPTURED_AT }}</time>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.replay-log {
  padding-top: 16px;
  border-top: 1px solid theme('colors.landing-border');
  color: var(--text);
}

.replay-log h2 {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
}

.replay-log ol {
  min-height: 176px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.replay-log li {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  min-height: 34px;
  font-size: 14.5px;
  color: theme('colors.code.text');
}

.replay-log li :deep(.feature-icon),
.replay-log time {
  color: theme('colors.on-dark.secondary');
}

.replay-log :deep(.status),
.replay-log time {
  align-self: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
}

@media (max-width: 1239px) {
  .replay-log {
    padding: 0;
    border: 0;
  }
}

/* Last in the column there: it needs no empty room for the rows to come. */
@media (max-width: 899px) {
  .replay-log ol {
    min-height: 0;
  }
}
</style>
