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
  <ul class="limits">
    <li v-for="limit in LIMITS" :key="limit.title"><b>{{ limit.title }}</b>{{ limit.text }}</li>
  </ul>
</template>

<style scoped>
.limits {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px 30px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.limits li {
  padding-top: 16px;
  border-top: 1px solid theme('colors.landing-border-hover');
  font-size: 15px;
  line-height: 1.55;
  color: theme('colors.on-dark.secondary');
}

.limits b {
  display: block;
  font-weight: 600;
  color: #fff;
}

@media (max-width: 1279px) {
  .limits {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .limits {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
