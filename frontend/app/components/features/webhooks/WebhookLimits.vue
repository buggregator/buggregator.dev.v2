<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'

const LIMITS = [
  { title: 'It filters by type, not by project or level', text: 'Put the finer choice on the other end: an If node on `project`, or one line in your script.' },
  { title: 'It does not write chat messages', text: 'The body is always the event. Slack and others want their own JSON, so n8n or a script stands in between.' },
  { title: 'It keeps no history of calls', text: 'Failed tries are in the log of the server, with the scheme and host of the address only. The path often holds a secret.' },
  { title: 'Traces, metrics and OpenTelemetry logs are not sent', text: 'A webhook goes out for what gets a card in the feed.' },
]
</script>

<template>
  <dl class="hook-limits">
    <div v-for="limit in LIMITS" :key="limit.title"><dt>{{ limit.title }}</dt><dd><CodeWords :text="limit.text" /></dd></div>
  </dl>
</template>

<style scoped>
.hook-limits {
  border-top: 1px solid theme('colors.landing-border');
}

.hook-limits div {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 8px 40px;
  padding: 18px 0;
  border-bottom: 1px solid theme('colors.landing-border');
  line-height: 1.6;
}

.hook-limits dt {
  font-weight: 600;
}

.hook-limits dd {
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 767px) {
  .hook-limits div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
