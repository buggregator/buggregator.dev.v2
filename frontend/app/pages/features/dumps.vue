<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import DumpExplorer from '~/components/features/dumps/DumpExplorer.vue'
import DumpsHero from '~/components/features/dumps/DumpsHero.vue'
import MeasureTimes from '~/components/features/dumps/MeasureTimes.vue'
import RayKinds from '~/components/features/dumps/RayKinds.vue'
import ReceiptsWorker from '~/components/features/dumps/ReceiptsWorker.vue'

// Design #12112. The page's own ideas: a dump() that breaks the shop's app and
// the switch that repairs it, a tree with the signs of its properties, code
// with its time to scale, a worker that waits for a click.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('dumps', {
  title: 'ray(), dump() and dd() in One Local Window — Buggregator',
  description: 'Send ray(), dump() and dd() output to Buggregator instead of your HTML or JSON response. See each dump with the file and line it came from, next to your errors and logs. Free, open source, runs locally.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const steps: FeatureStep[] = [
  {
    title: 'Change the address, not the code',
    text: 'Two lines in .env. In Docker Compose use the service name instead of 127.0.0.1.',
    code: [
      { id: 'vardumper', label: 'dump() and dd()', lang: 'env', code: 'VAR_DUMPER_FORMAT=server\nVAR_DUMPER_SERVER=127.0.0.1:9912' },
      { id: 'laravel', label: 'Laravel and Ray', lang: 'env', code: '# php artisan ray:publish-config, then in .env:\nRAY_HOST=ray@127.0.0.1\nRAY_PORT=8000' },
      { id: 'ray', label: 'Ray, any PHP', lang: 'php', code: '// ray.php in the root of the project\nreturn [\n    \'enable\' => true,\n    \'host\' => \'ray@127.0.0.1\',\n    \'port\' => 8000,\n];' },
      { id: 'php', label: 'PHP without .env', lang: 'php', code: '$_SERVER[\'VAR_DUMPER_FORMAT\'] = \'server\';\n$_SERVER[\'VAR_DUMPER_SERVER\'] = \'127.0.0.1:9912\';' },
    ],
  },
  {
    title: 'Call it where nobody sees the output',
    text: 'A queue worker, RoadRunner or Swoole has no browser to print to. The dump is in the feed all the same.',
  },
]
</script>

<template>
  <div class="dumps-page">
    <DumpsHero />

    <FeatureSection
      title="The whole object, and you open what you need"
      lead="A dump is a tree, with types and with the properties that code outside cannot reach. The sign in front tells you who can."
      tone="mid"
    >
      <DumpExplorer />
    </FeatureSection>

    <FeatureSection
      title="Put ray()->measure() between the lines"
      lead="Each call tells how long it took since the one before. The gaps here are drawn to scale: checkout waits 5 seconds for the payment provider, then gives up on order NW-20418."
    >
      <MeasureTimes />
    </FeatureSection>

    <FeatureSection
      title="ray()->pause() holds a worker in the middle of its work"
      lead="Three receipts are about to go out. The script waits for your click before each one. Continue sends it. Stop ends the script, and the rest stays unsent."
      tone="mid"
    >
      <ReceiptsWorker />
    </FeatureSection>

    <FeatureSection title="ray() draws each thing its own way" lead="The calls stay as they are in your code. Only the address changes, and no Ray app is needed.">
      <RayKinds />
      <p class="dumps-page__laravel">With <code>spatie/laravel-ray</code> you also see SQL queries, Eloquent models, jobs, events, views and mailables.</p>
    </FeatureSection>

    <FeatureSection id="screen" title="Dumps in Buggregator" tone="mid" :width="1100">
      <FeatureVideoBlock feature="dumps">
        <AppShot
          :wide="{ src: '/features/dumps-feed.webp', width: 1500, height: 896 }"
          :phone="{ src: '/features/dumps-feed-390.webp', width: 780, height: 1688 }"
          alt="The feed of Buggregator 2.23.0 with dumps from ray() and dump()"
          address="127.0.0.1:8000"
        />
      </FeatureVideoBlock>
      <h3 class="dumps-page__shot">One dump, opened</h3>
      <AppShot
        :wide="{ src: '/features/dumps-order.webp', width: 1500, height: 583 }"
        :phone="{ src: '/features/dumps-order-390.webp', width: 780, height: 1520 }"
        alt="A dump of App\Order in Buggregator 2.23.0, with the file, the line and the value as a tree"
        address="127.0.0.1:8000/var-dump"
      />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="ray() comes to port 8000, dump() to 9912."
      :ports="[8000, 9912]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/var-dumper.html', label: 'VarDumper in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'xdebug', text: 'When a dump is not enough' },
        { feature: 'logs', text: 'What should stay in the code' },
        { feature: 'htmlPages', text: 'Send a whole page of your own' },
        { feature: 'feedFilters', text: 'See only your own dumps' },
      ]"
    />
  </div>
</template>

<style scoped>
.dumps-page {
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.dumps-page :deep(.feature-section__title) {
  text-wrap: balance;
}

.dumps-page__laravel {
  margin-top: 20px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.dumps-page__laravel code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  color: #dbe4ee;
}

.dumps-page__shot {
  margin: 40px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
