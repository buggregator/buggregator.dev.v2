<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import CallGraphSection from '~/components/features/profiler/CallGraphSection.vue'
import ProfilerHero from '~/components/features/profiler/ProfilerHero.vue'
import RunComparison from '~/components/features/profiler/RunComparison.vue'
import SentryLooks from '~/components/features/profiler/SentryLooks.vue'
import TopFunctions from '~/components/features/profiler/TopFunctions.vue'
import type { ProfileSet } from '~/components/features/profiler/profile'
import profileSet from '~/components/features/profiler/profiles.json'
import { FRAMEWORKS } from '~/components/features/profiler/samples'

// Design #12112. The page's own idea: a slow report the visitor fixes with two
// switches while its flame chart shrinks, on four measured profiles.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('profiler', {
  title: 'PHP Performance Profiler with Flame Graphs — Buggregator',
  description: 'Profile PHP locally with XHProf or the Sentry SDK. Flame chart, call graph, two runs compared. An open-source Blackfire alternative.',
  fonts: ['JetBrainsMono-Medium'],
})

const { runs, functions, graph, comparison, looks } = profileSet as ProfileSet

const steps: FeatureStep[] = [
  {
    title: 'Turn profiling on in your app',
    text: 'Pick what you already use. Laravel and Symfony send nothing until profiling is on: the package alone is not enough.',
    code: FRAMEWORKS,
  },
  {
    title: 'Load the slow page',
    text: 'The profile is in the feed when the request ends. Switch profiling off when you are done: it slows every request down. With XHProf, PHP’s own functions, like PDOStatement::execute, are left out by default. The profiles on this page have them: with spiral-packages/profiler in plain PHP you can add them, the documentation shows how.',
  },
]
</script>

<template>
  <FeaturePage page="profiler">
    <ProfilerHero :runs="runs" />

    <FeatureSection
      title="By total time, main() always wins"
      lead="A function’s total includes everything it called, so the outermost ones lead and tell you nothing. Sort by its own time, and the first row is the one to fix."
    >
      <TopFunctions :functions="functions" :total="runs.none.ms" />
    </FeatureSection>

    <CallGraphSection :graph="graph" />

    <FeatureSection
      title="Two runs, side by side"
      lead="Pick two profiles in the feed and compare them. Here is the report as it was, and after both fixes. Each time is the function’s own."
    >
      <RunComparison :functions="comparison" :runs="runs" />
    </FeatureSection>

    <FeatureSection
      title="On the Sentry SDK? You need no XHProf"
      lead="With the Excimer extension, the Sentry PHP SDK looks at your code about every 10 ms and notes what is running. Buggregator turns these looks into the same charts, next to the trace of the request."
    >
      <SentryLooks :looks="looks" />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same report in Buggregator">
      <div class="profiler-shots">
        <FeatureVideoBlock feature="profiler">
          <AppShot
            :wide="{ src: '/features/profiler-flame.webp', width: 1500, height: 896 }"
            :phone="{ src: '/features/profiler-flame-390.webp', width: 780, height: 1688 }"
            alt="The flame chart of the December report in Buggregator 2.23.0"
            address="127.0.0.1:8000/profiler"
          />
        </FeatureVideoBlock>
        <p>The width of a bar can be wall time, CPU, memory or peak memory. A profile that only counts calls or samples opens in the same views, on its count.</p>
        <h3>Top functions, sorted by their own time</h3>
        <AppShot
          :wide="{ src: '/features/profiler-top.webp', width: 1500, height: 896 }"
          :phone="{ src: '/features/profiler-top-390.webp', width: 780, height: 1688 }"
          alt="Top functions in Buggregator 2.23.0: NumberFormatter::__construct is first by its own wall time"
          address="127.0.0.1:8000/profiler"
        />
      </div>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Profiles arrive on port 8000, like everything over HTTP."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/xhprof.html', label: 'Profiler in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'traces', text: 'Which service the time went to' },
        { feature: 'requestTimeline', text: 'The queries, one by one' },
        { feature: 'xdebug', text: 'Stop in the function and look inside' },
        { feature: 'mcp', text: 'Ask your assistant for the slowest call' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.profiler-shots h3 {
  margin: 40px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.profiler-shots p {
  max-width: 52em;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}
</style>
