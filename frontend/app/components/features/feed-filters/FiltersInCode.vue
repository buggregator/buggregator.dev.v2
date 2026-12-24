<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// What the app sends to be found by, and the filters over HTTP.
const APP: CodeTab[] = [
  { id: 'sentry', label: 'Sentry', lang: 'php', code: `\\Sentry\\init([
    'dsn' => 'http://sentry@buggregator.team:8000/1',
    'server_name' => gethostname(),
    'environment' => 'local',
    'tags' => ['feature' => 'checkout'],
]);` },
  { id: 'monolog', label: 'Monolog', lang: 'php', code: `use Monolog\\Processor\\HostnameProcessor;

$logger->pushProcessor(new HostnameProcessor());` },
]
const HTTP: CodeTab[] = [{ id: 'http', label: 'HTTP', code: `# only my laptop, only errors
curl 'http://127.0.0.1:8000/api/events?host=ada-laptop&level=error'

# everything but the CI
curl 'http://127.0.0.1:8000/api/events?not.host=ci-runner-3'

# who sends here, with counts
curl http://127.0.0.1:8000/api/events/facets` }]
</script>

<template>
  <div class="filters-code">
    <div>
      <h3>Your app</h3>
      <CodeTabs :tabs="APP" label="SDK" />
    </div>
    <div>
      <h3>The same filters over HTTP</h3>
      <CodeTabs :tabs="HTTP" label="HTTP" />
    </div>
  </div>
  <h3 id="screen" class="filters-code__shot">Every value shows how many events have it</h3>
  <AppShot
    :wide="{ src: '/features/feed-filters-list.webp', width: 1440, height: 900 }"
    :phone="{ src: '/features/feed-filters-390.webp', width: 780, height: 1560 }"
    alt="The feed in Buggregator 2.23.0 with its filter line: every machine in the list has its number of events"
    address="127.0.0.1:8000"
  />
</template>

<style scoped>
.filters-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px 40px;
  align-items: start;
}

h3 {
  margin-bottom: 12px;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.35;
}

.filters-code__shot {
  margin: 68px 0 26px;
  font-size: 27px;
  scroll-margin-top: 88px;
}

@media (max-width: 899px) {
  .filters-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
