<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import { IMPORT_METHODS, MOCK_SERVICES, serviceAddress, serviceNote, STRIPE_CLIENT } from '~/data/mock-services'

// The services that are mocked in one press: the chosen one shows what
// answers and the address for the app. On a phone the others are names only.
const chosen = ref(0)

const CODE: CodeTab[] = [
  { id: 'app', label: 'Your app', lang: 'php', code: STRIPE_CLIENT },
  { id: 'methods', label: 'Only the methods you need', lang: 'sh', code: IMPORT_METHODS },
]
</script>

<template>
  <div class="services">
    <div class="services__list" role="group" aria-label="Services">
      <button v-for="(service, i) in MOCK_SERVICES" :key="service.name" type="button" :aria-pressed="chosen === i" @click="chosen = i">
        {{ service.name }}<small>{{ serviceNote(service) }}</small>
      </button>
    </div>
    <div class="services__side">
      <div class="services__address" aria-live="polite">
        <p>Point your app here</p>
        <code>{{ serviceAddress(MOCK_SERVICES[chosen]!) }}</code>
        <p class="services__note">{{ serviceNote(MOCK_SERVICES[chosen]!) }}</p>
      </div>
      <CodeTabs :tabs="CODE" label="Mock a service" />
    </div>
    <div class="services__below">
      <p>The rules come from the spec the service itself publishes: its own example, or made-up data of the same shape. Need a declined card? Edit the rule.</p>
      <SiteLink href="https://docs.buggregator.dev/config/mock-services.html">All services and their methods</SiteLink>
    </div>
  </div>
</template>

<style scoped>
.services {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 24px;
  align-items: start;
}

.services__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.services__list button {
  display: flex;
  flex-direction: column;
  padding: 11px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
  text-align: left;
  color: var(--text);
}

.services__list button:hover {
  background: var(--surface-2);
}

.services__list button[aria-pressed="true"] {
  border-color: var(--action);
  background: var(--info-bg);
  box-shadow: inset 0 0 0 1px var(--action);
}

.services__list button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.services__list small {
  display: block;
  margin-top: 2px;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.45;
  color: var(--text-2);
}

.services__side {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.services__address {
  padding: 14px 18px 16px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-2);
}

.services__address code {
  display: block;
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 17px;
  font-weight: 500;
  font-variant-ligatures: none;
  overflow-wrap: anywhere;
  color: var(--text);
}

.services__note {
  display: none;
  margin-top: 6px;
}

.services__below {
  grid-column: 1 / -1;
  max-width: 46em;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-2);
}

.services__below p {
  margin-bottom: 8px;
}

@media (max-width: 899px) {
  .services {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .services__list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .services__list button {
    justify-content: center;
    min-height: 44px;
    padding: 0 13px;
    font-size: 15px;
  }

  .services__list small {
    display: none;
  }

  /* Two lines: the code under it stays where it is when the service changes. */
  .services__note {
    display: block;
    min-height: 42px;
  }

  .services__address code {
    font-size: 14.5px;
  }
}

/* Here the longest address takes two lines and its note three. */
@media (max-width: 379px) {
  .services__address {
    min-height: 168px;
  }
}
</style>
