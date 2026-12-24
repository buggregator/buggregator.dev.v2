<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { CodeTab } from '~/components/features/page/CodeTabs.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import FieldTable from '~/components/features/feed-filters/FieldTable.vue'
import FiltersHero from '~/components/features/feed-filters/FiltersHero.vue'
import FiltersInCode from '~/components/features/feed-filters/FiltersInCode.vue'
import LinkDemo from '~/components/features/feed-filters/LinkDemo.vue'
import LiveFeed from '~/components/features/feed-filters/LiveFeed.vue'
import { FEED_ICONS } from '~/components/features/feed-filters/icons'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12110. The page's own ideas: 412 events of a team of which six are
// yours, what a filter cannot see, a link that carries it, a feed that waits.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('feedFilters', {
  title: 'Shared Dev Server Feed Filters: by Machine, Environment, User, Channel — Buggregator',
  description: 'One Buggregator for the whole team? Filter the event feed by machine, environment, user, Monolog channel, level, release or Sentry tag. Filters go into the link you share. Same filters in the API and MCP. Free and open source.',
  // The address and the machines in the hero.
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const hasVideo = featureVideosFor('/features/feed-filters').length > 0

// The one page whose server is for the whole network: the shared first step
// binds 127.0.0.1, where no colleague could reach it.
const imageTag = useServerImageTag()
const start = computed<CodeTab[]>(() => [
  { id: 'docker', label: 'Docker', code: `$ docker run -p 8000:8000 -p 1025:1025 -p 9912:9912 -p 9913:9913 ghcr.io/buggregator/server:${imageTag.value}` },
  { id: 'binary', label: 'Binary', code: `$ ${binaryInstallCommand('unix')}\n$ ~/.local/bin/buggregator` },
])
const steps: FeatureStep[] = [
  {
    title: 'Point every app at it',
    text: 'The DSN is the same for all. The machine’s name tells you apart.',
    code: { id: 'env', label: '.env', lang: 'env', code: 'SENTRY_LARAVEL_DSN=http://sentry@buggregator.team:8000/1' },
  },
  { title: 'Pick your machine', text: 'Click Host, choose your machine with Enter, and bookmark the page. Shift Enter hides a machine instead.' },
]
</script>

<template>
  <div class="ff-page">
    <FiltersHero />

    <FeatureSection title="“Only my laptop” hides your mail. “All but the CI” keeps it" tone="mid">
      <template #lead>
        A filter can only find what an event carries. A mail names no machine, so <code>host = ada-laptop</code> leaves it out. <code>host ≠ ci-runner-3</code> hides what is from the CI and keeps the rest.
      </template>
      <FieldTable />
      <p class="ff-page__note">HTTP dumps and VarDumper dumps carry the host of the request, not the machine. Dumps from the command line have no host. A Sentry logger counts as the channel. Mail has a trace id when your app adds the header; the trace is a filter of the API and MCP only. A tag whose name contains “:” cannot be filtered.</p>
    </FeatureSection>

    <FeatureSection
      title="Send a link, not a screenshot"
      lead="The filters are in the address of the page. Your colleague opens it and sees the same events, live. Change the address and look."
    >
      <LinkDemo />
    </FeatureSection>

    <FeatureSection
      title="Press P, and the feed stands still"
      lead="You read one line while your app writes a hundred more. Pause them, or keep the one event you work on above all others."
      tone="mid"
    >
      <LiveFeed />
      <dl class="ff-page__keys">
        <div><dt><kbd>P</kbd></dt><dd>Stops new events on every page. They are stored meanwhile and appear when you go on.</dd></div>
        <div><dt><FeatureIcon :svg="FEED_ICONS.onTop" /><span class="sr-only">Keep on top</span></dt><dd>Keeps an event on top, three by default. Filters and search do not hide it.</dd></div>
        <div><dt><FeatureIcon :svg="FEED_ICONS.star" /><span class="sr-only">Favorite</span></dt><dd>A favorite survives Clear. An event you keep on top becomes one too.</dd></div>
      </dl>
      <p class="ff-page__note">With a filter on, new events that do not match stay out of the feed. A line above it counts them.</p>
    </FeatureSection>

    <FeatureSection
      title="Your SDK already says who you are"
      lead="Sentry and Ray send the name of the machine by themselves. Monolog needs one line. A tag of your own becomes a filter too."
    >
      <FiltersInCode />
    </FeatureSection>

    <FeatureSection v-if="hasVideo" title="From a noisy feed to yours, in one minute" tone="mid" :width="1100">
      <FeatureVideoBlock feature="feedFilters" />
    </FeatureSection>

    <FeatureSetupSteps
      start-title="Start one Buggregator for the team"
      start-text="On a machine all of you reach. It is a development tool: keep it inside your network, or turn on SSO. Filters need version 2.14.0 or later; after an update older events join them in the background."
      :start-tabs="start"
      :ports="[]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/feed-filters.html', label: 'Feed filters in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'logs', text: 'The same filter line, for every log source' },
        { feature: 'sentry', text: 'Errors in groups, with their releases' },
        { feature: 'mcp', text: '“Show the last errors from my laptop”' },
        { feature: 'testing', text: 'A test that waits only for its own events' },
      ]"
    />
  </div>
</template>

<!-- Not an import in the script: that one is missing from the server's HTML. -->
<style src="~/components/features/feed-filters/feed-filters.css"></style>

<style scoped>
.ff-page {
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.ff-page__note {
  max-width: 58em;
  margin-top: 18px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.ff-page__keys {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
  margin-top: 24px;
}

.ff-page__keys dt {
  --icon-size: 20px;

  display: flex;
  align-items: center;
  min-height: 28px;
  color: theme('colors.accent.DEFAULT');
}

.ff-page__keys dd {
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.55;
  color: theme('colors.code.text');
}

@media (max-width: 767px) {
  .ff-page__keys {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
}
</style>
