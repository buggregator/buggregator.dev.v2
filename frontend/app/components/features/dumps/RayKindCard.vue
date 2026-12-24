<script setup lang="ts">
import ColorLog from './ColorLog.vue'
import EventCard from './EventCard.vue'
import PhpText from './PhpText.vue'
import PriceTable from './PriceTable.vue'
import ScrollBox from './ScrollBox.vue'
import { COUNTS, EXCEPTION, type RayKindId } from '~/data/dumps-demo'

// How the app draws one kind of ray() call.
defineProps<{ kind: RayKindId }>()
</script>

<template>
  <EventCard source="ray">
    <div v-if="kind === 'exception'" class="ray-exception">
      <p class="ray-exception__type">{{ EXCEPTION.type }}</p>
      <p class="ray-exception__message">{{ EXCEPTION.message }}</p>
      <p class="ray-exception__frame"><b>{{ EXCEPTION.method }}</b> at line {{ EXCEPTION.line }}</p>
      <ScrollBox class="ray-exception__code" label="Code of the exception"><PhpText :code="EXCEPTION.code" /></ScrollBox>
    </div>
    <PriceTable v-else-if="kind === 'table'" />
    <template v-else-if="kind === 'color'">
      <ColorLog text="Receipt sent" color="green" />
      <ColorLog text="payment_failed" color="red" />
    </template>
    <template v-else-if="kind === 'count'">
      <p v-for="text in COUNTS" :key="text" class="ray-count">{{ text }}</p>
    </template>
    <p v-else class="ray-html"><b>84.50 EUR</b>, <i>payment failed</i></p>
  </EventCard>
</template>

<style scoped>
.ray-exception {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--bg);
}

.ray-exception__type {
  padding: 12px 14px 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--err);
}

.ray-exception__message {
  padding: 4px 14px 12px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.6;
}

.ray-exception__frame {
  padding: 8px 14px;
  background: var(--surface);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-2);
}

.ray-exception__frame b {
  font-weight: 700;
  color: var(--text);
}

.ray-exception__code {
  padding: 18px;
  font-size: 12px;
  line-height: 1.7;
}

.ray-count {
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.6;
}

.ray-count + .ray-count {
  margin-top: 8px;
}

.ray-html {
  padding: 12px 14px;
  border-radius: 6px;
  background: #fff;
  font-family: "Times New Roman", serif;
  font-size: 16px;
  line-height: 1.5;
  color: #111;
}

.ray-html b { font-weight: 700; }
.ray-html i { font-style: italic; }
</style>
