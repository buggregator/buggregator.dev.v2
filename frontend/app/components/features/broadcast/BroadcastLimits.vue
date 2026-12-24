<script setup lang="ts">
// What Buggregator leaves to the real server.
const LIMITS = [
  { title: 'No WebSocket', text: 'Browsers connect to the real Reverb or Pusher, not to Buggregator.' },
  { title: 'No channel queries', text: 'Ask the real server who is on a channel.' },
  { title: 'No decryption', text: 'Data on encrypted channels is shown as it was sent.' },
  { title: 'No unsigned requests', text: 'A POST without a signature lands in HTTP dumps.' },
]
</script>

<template>
  <dl class="site-limits">
    <div v-for="limit in LIMITS" :key="limit.title"><dt>{{ limit.title }}</dt><dd>{{ limit.text }}</dd></div>
  </dl>
</template>
