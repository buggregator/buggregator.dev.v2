<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import TraceStatus from './TraceStatus.vue'
import { spanNote } from './trace-story'
import type { SpanLog, SpanRow } from './trace'

// The chosen span: its times and one line on what they tell.
const props = defineProps<{ span: SpanRow, rows: SpanRow[], logs: SpanLog[] }>()
const note = computed(() => spanNote(props.span, props.rows, props.logs))
</script>

<template>
  <div class="span-detail" aria-live="polite">
    <h3><TraceStatus :is-failed="span.isFailed" :word="span.isFailed ? 'failed' : 'ok'" />{{ span.name }}</h3>
    <dl>
      <div><dt>Duration</dt><dd>{{ span.durationMs }} ms</dd></div>
      <div><dt>Self time</dt><dd>{{ span.selfMs }} ms</dd></div>
      <div><dt>Starts at</dt><dd>{{ span.startMs }} ms</dd></div>
      <div><dt>Service</dt><dd>{{ span.service }}</dd></div>
    </dl>
    <p><FeatureIcon :name="note.icon" /><span>{{ note.text }}</span></p>
  </div>
</template>

<style scoped>
.span-detail {
  flex: 1;
  min-height: 150px;
  padding: 12px 18px 14px;
  border-top: 1px solid var(--line);
  background: var(--surface);
}

.span-detail h3 {
  display: flex;
  gap: 9px;
  align-items: baseline;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  font-variant-ligatures: none;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.span-detail dl {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 26px;
  margin: 10px 0 0;
}

.span-detail dt {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-3);
}

.span-detail dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
}

.span-detail p {
  --icon-size: 16px;

  display: flex;
  gap: 7px;
  align-items: flex-start;
  margin-top: 10px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-2);
}

.span-detail p .feature-icon {
  margin-top: 2px;
}

@media (max-width: 639px) {
  .span-detail {
    padding: 12px 14px 14px;
  }
}
</style>
