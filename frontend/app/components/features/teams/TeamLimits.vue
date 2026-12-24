<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'

const LIMITS = [
  { title: 'Everyone who is in sees every project', text: 'Projects sort events. They are not walls between teams. For a wall, run a second server.' },
  { title: 'Apps send without a password', text: 'With sign-in on, the pages and the API behind them are closed, but whoever reaches the address can still send events. Keep the mail, dump and log ports inside your network.' },
  { title: 'One server, one writer', text: 'There is no second replica and no failover. It is a tool for development and staging.' },
  { title: 'Nothing is deleted until you say so', text: 'Set `retention.maxAge: 7d` or `maxEvents: 10000` in the chart. Favorites always stay.' },
  { title: 'Scripts need a token once sign-in is on', text: 'A test that reads mails over the API sends `X-Auth-Token`. The token of a signed-in person is valid for 30 days.' },
]
</script>

<template>
  <dl class="limits">
    <div v-for="limit in LIMITS" :key="limit.title"><dt>{{ limit.title }}</dt><dd><CodeWords :text="limit.text" /></dd></div>
  </dl>
</template>

<style scoped>
.limits {
  margin: 0;
  border-top: 1px solid theme('colors.landing-border');
}

.limits div {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 8px 40px;
  padding: 18px 0;
  border-bottom: 1px solid theme('colors.landing-border');
  line-height: 1.6;
}

.limits dt {
  font-weight: 600;
}

.limits dd {
  margin: 0;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 767px) {
  .limits div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
