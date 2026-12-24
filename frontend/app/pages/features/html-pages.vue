<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import HtmlPagesHero from '~/components/features/html-pages/HtmlPagesHero.vue'
import PageSearch from '~/components/features/html-pages/PageSearch.vue'
import SandboxProof from '~/components/features/html-pages/SandboxProof.vue'
import WaysToSend from '~/components/features/html-pages/WaysToSend.vue'
import { FEATURE_PAGES } from '~/data/features'
import { featureVideosFor } from '~/data/feature-videos'

// Design #12111. The page's own ideas: an editor whose text is drawn as the
// app draws it, a page that tries to get out of its frame, a week to search.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('htmlPages', {
  title: 'Send Your Own HTML Page as a Debug Event: Reports, Previews — Buggregator',
  description: 'Send a test report, a nightly job summary or a markup preview to Buggregator with one POST. It shows the page as it is, with its own CSS and JavaScript, in a sandbox, next to your errors and logs. Free and open source.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium', 'JetBrainsMono-SemiBold'],
})

const hasVideo = featureVideosFor(FEATURE_PAGES.htmlPages.to).length > 0

const steps: FeatureStep[] = [
  {
    title: 'Send a page',
    text: 'Any HTML will do. The answer is {"status":true}.',
    code: {
      id: 'send',
      label: 'curl',
      code: `$ curl http://html@127.0.0.1:8000 -H 'Content-Type: text/html' \\
  --data '<title>Hello</title><h1>It works</h1>'`,
    },
  },
  {
    title: 'Open it',
    text: 'It is under Dumps › HTML pages, and in the feed. Source, next to the page, shows its markup.',
  },
]
</script>

<template>
  <div>
    <HtmlPagesHero />

    <FeatureSection
      title="Your scripts run, and they stay in their box"
      lead="The page gets a frame of its own. It cannot read Buggregator’s cookies, its storage or your sign-in. The page below tries it right now, in your browser."
      tone="mid"
    >
      <SandboxProof />
      <p class="html-note">Sending events stays open to everybody, scripts too. So do not send a page whose script sends a new page: it would go round in a circle.</p>
    </FeatureSection>

    <FeatureSection
      title="A week later, one word finds the page"
      lead="Search looks at the title and at the text you can see. It does not look into scripts, so write the words you will look for into the markup."
    >
      <PageSearch />
    </FeatureSection>

    <FeatureSection title="Anything that can write a file can send it" tone="mid">
      <template #lead>
        There is no package to install and no template to fill in. The <code>&lt;title&gt;</code> of the page becomes the title of the event.
      </template>
      <WaysToSend />
    </FeatureSection>

    <FeatureSection id="screen" title="The same two pages in Buggregator" :width="1160">
      <div class="html-shots">
        <div>
          <h3>In the feed: a picture of each page</h3>
          <AppShot
            :wide="{ src: '/features/html-pages-in-feed.webp', width: 1500, height: 938 }"
            :phone="{ src: '/features/html-pages-in-feed-390.webp', width: 780, height: 1560 }"
            alt="The feed of Buggregator 2.23.0 with HTML pages as cards"
            address="127.0.0.1:8000/html"
          />
        </div>
        <div>
          <h3>Opened: the script has drawn the chart</h3>
          <AppShot
            :wide="{ src: '/features/html-pages-open.webp', width: 1500, height: 854 }"
            :phone="{ src: '/features/html-pages-open-390.webp', width: 780, height: 1560 }"
            alt="An opened HTML page in Buggregator 2.23.0 with its chart and table"
            address="127.0.0.1:8000/html"
          />
        </div>
      </div>
    </FeatureSection>

    <FeatureSection v-if="hasVideo" title="HTML pages at work" tone="mid" :width="1100">
      <FeatureVideoBlock feature="htmlPages" />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Pages arrive on port 8000, next to the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/html.html', label: 'HTML pages in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'dumps', text: 'Ray and VarDumper, as readable trees' },
        { feature: 'email', text: 'Emails as they look on a phone and in dark mode' },
        { feature: 'cron', text: 'Which nightly jobs ran, failed or never started' },
        { feature: 'mcp', text: 'Your assistant can read the page too' },
      ]"
    />
  </div>
</template>

<style scoped>
.html-note {
  max-width: 56em;
  margin-top: 16px;
  font-size: 14.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.html-shots {
  display: grid;
  gap: 36px;
}

.html-shots h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
