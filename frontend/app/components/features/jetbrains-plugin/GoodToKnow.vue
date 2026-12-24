<script setup lang="ts">
const FACTS = [
  { name: 'Freemium, with a 30-day trial', text: 'The plugin has a paid part, and you can try it for 30 days. Buggregator and Trap stay free.' },
  { name: 'It needs an IDE from 2025.3.1', text: 'That is for version 2026.1.0. On an older IDE, Marketplace offers an older version of the plugin.' },
  { name: 'Sign-in happens inside the IDE', text: 'If your login provider refuses browsers built into other programs, use the button that opens the page in your own browser.' },
  { name: 'Your apps do not talk to the plugin', text: 'They send to the server or to Trap, as they do today. With a server you can take the plugin out, and no event is lost.' },
]
</script>

<template>
  <dl class="facts">
    <div v-for="fact in FACTS" :key="fact.name">
      <dt>{{ fact.name }}</dt>
      <dd>{{ fact.text }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.facts {
  margin: 0;
  border-top: 1px solid theme('colors.landing-border');
}

.facts > div {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 8px 40px;
  padding: 18px 0;
  border-bottom: 1px solid theme('colors.landing-border');
  line-height: 1.6;
}

.facts dt {
  font-weight: 600;
}

.facts dd {
  margin: 0;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 767px) {
  .facts > div {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
