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
  <dl class="site-limits">
    <div v-for="limit in LIMITS" :key="limit.title"><dt>{{ limit.title }}</dt><dd><CodeWords :text="limit.text" /></dd></div>
  </dl>
</template>
