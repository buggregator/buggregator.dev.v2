<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import AgentWrites from '~/components/features/plugins/AgentWrites.vue'
import GuideLinks from '~/components/features/plugins/GuideLinks.vue'
import PluginParts from '~/components/features/plugins/PluginParts.vue'
import PluginsHero from '~/components/features/plugins/PluginsHero.vue'
import PortMessage from '~/components/features/plugins/PortMessage.vue'
import ShortPoints from '~/components/features/plugins/ShortPoints.vue'
import CodeWords from '~/components/ui/CodeWords.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import { TEST_COMMANDS, TOOL_COMMANDS, toolNote } from '~/data/plugins-demo'

// #14491, texts #14490. The page's own ideas: a run whose plugin can be turned
// off, a plugin whose parts are lit in the request and on the card, the steps
// of an agent, a message of bytes.
definePageMeta({ layout: 'landing' })
const tool = ref(TOOL_COMMANDS[0]!.id)
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('plugins', {
  title: 'Test Reports and Webhooks as Cards: Lua Plugins — Buggregator',
  description: 'See a PHPUnit, pytest or ESLint run as one card. Turn JSON from any webhook into a card with a short Lua plugin, or let your AI agent write it.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const DOCS = 'https://docs.buggregator.dev'

const ON_THE_CARD = [
  { title: 'Why each test failed', text: 'The first 20 failures with their messages, up to 400 more in a table.' },
  { title: 'Where the time went', text: 'The ten slowest tests, slowest first.' },
  { title: 'What the linter keeps finding', text: 'Problems by level, the rules broken most often, then file and line.' },
]
const OWN_CARD = [
  { title: 'The card changes while you type', text: 'Open a caught request, press Make a card, then By hand. You start from a small plugin that already works.' },
  { title: 'A mistake loses nothing', text: 'If the plugin fails, the request is kept as an HTTP dump, with the reason and the line.' },
  { title: 'It can answer the sender', text: 'Return a status, headers and a body of your own along with the card.' },
]
const PORTS = [
  { title: 'syslog', text: 'Ready to turn on. Each message is a card.' },
  { title: 'SMS over SMPP', text: 'Ready to turn on. Stands in for the provider’s gateway, and nothing is sent.' },
  { title: 'Your device', text: 'A tracker or a sensor talks in bytes. Read its place and battery instead.' },
]

const steps: FeatureStep[] = [
  {
    title: 'Turn on the plugin for reports',
    text: 'In the app, or with one command.',
    path: ['Plugins', 'Ready plugins', 'Turn on'],
    code: { id: 'on', label: 'curl', code: `$ curl http://127.0.0.1:8000/api/plugins --json '{"example": "reports"}'` },
  },
  { title: 'Run your tests and send the report', text: 'The card is there as soon as the report arrives.', code: TEST_COMMANDS },
]
</script>

<template>
  <FeaturePage page="plugins" class="plugins-page">
    <PluginsHero />

    <FeatureSection
      title="Press Turn on, and the next run is a card"
      lead="The plugins are already inside the server. Your tool writes its usual report, curl sends it, and your project gets no new package from us."
    >
      <CodeTabs :tabs="TOOL_COMMANDS" label="Your tool" @pick="tool = $event" />
      <p class="plugins-page__note" aria-live="polite"><CodeWords :text="toolNote(tool)" /></p>
      <ShortPoints :points="ON_THE_CARD" class="plugins-page__points" />
      <p class="plugins-page__also">Also ready to turn on: Stripe webhooks, Grafana alerts and GitHub Actions runs.</p>
      <div class="plugins-page__links">
        <SiteLink :href="`${DOCS}/config/test-reports.html`">Test and linter reports</SiteLink>
        <SiteLink :href="`${DOCS}/plugins/languages.html`">Commands for PHP, JavaScript, Python, Go, Java, Kotlin, Ruby and C#</SiteLink>
      </div>
    </FeatureSection>

    <FeatureSection
      title="Your own JSON, your own card"
      lead="Say which requests to take and what to show. A plugin is one small Lua file, and it works from the next request, without a restart."
    >
      <PluginParts />
      <ShortPoints :points="OWN_CARD" class="plugins-page__points" />
      <div class="plugins-page__links">
        <SiteLink :href="`${DOCS}/plugins/webhooks.html`">Webhooks of any service, with GitLab as the example</SiteLink>
        <SiteLink :href="`${DOCS}/config/plugins.html`">The plugin file in full</SiteLink>
      </div>
    </FeatureSection>

    <FeatureSection
      title="Never written Lua? Your AI agent writes it"
      lead="Buggregator has the real request, and your agent reads it there. It writes the plugin, tries it on that request and saves it."
    >
      <AgentWrites />
    </FeatureSection>

    <FeatureSection title="Pick a task, copy the plugin" lead="Each guide has the plugin to copy, the command that sends the data and a picture of the card.">
      <GuideLinks />
      <div class="plugins-page__links">
        <SiteLink :href="`${DOCS}/plugins/`">All guides by task</SiteLink>
      </div>
    </FeatureSection>

    <FeatureSection
      id="screen" tone="blue"
      title="A failed test run, next to everything else"
      lead="The card is in the feed with your other events, and under Dumps › Plugins. Open it to see the report as it was sent."
    >
      <div class="plugins-page__shots">
        <AppShot
          :wide="{ src: '/features/plugins-run.webp', width: 1500, height: 938 }"
          :phone="{ src: '/features/plugins-run-390.webp', width: 780, height: 1560 }"
          alt="A failed test run in Buggregator 2.24.0: the number of failed tests, their messages and the slowest tests"
          address="127.0.0.1:8000/plugin"
        />
        <div>
          <h3>The page Plugins shows what works, and what each plugin takes</h3>
          <AppShot
            :wide="{ src: '/features/plugins-page.webp', width: 1500, height: 858 }"
            :phone="{ src: '/features/plugins-page-390.webp', width: 780, height: 1452 }"
            alt="The page Plugins of Buggregator 2.24.0: plugins that are on, and ready ones with the button Turn on"
            address="127.0.0.1:8000/plugins"
          />
        </div>
      </div>
    </FeatureSection>

    <FeatureSection
      split
      title="Not everything speaks HTTP"
      lead="A plugin can open a TCP port of its own. Each message becomes a card, and the plugin can answer the sender."
    >
      <template #aside>
        <ShortPoints :points="PORTS" class="plugins-page__points" />
        <div class="plugins-page__links">
          <SiteLink :href="`${DOCS}/config/plugin-ports.html`">Plugins with a port of their own</SiteLink>
          <SiteLink :href="`${DOCS}/plugins/device-protocol.html`">Read the protocol of a device</SiteLink>
        </div>
      </template>
      <PortMessage />
    </FeatureSection>

    <FeatureSection title="What a plugin can touch">
      <dl class="site-limits">
        <div><dt>Only the data it was sent</dt><dd>A plugin cannot read files, use the network or start programs.</dd></div>
        <div><dt>A slow one does not hold up the rest</dt><dd>Each plugin runs in a process of its own and has half a second for one event.</dd></div>
        <div><dt>Plain files, ready for git</dt><dd>All plugins are in one folder. The last 10 texts of each are kept, so you can go back.</dd></div>
        <div><dt>You decide who may change them</dt><dd><CodeWords text="Let agents only read and try with `MCP_PLUGIN_WRITE=false`, or mount the folder read-only." /></dd></div>
      </dl>
    </FeatureSection>

    <FeatureSetupSteps
      start-text="The web UI is on port 8000, and reports go to the same port. In Docker the folder keeps your plugins when the container is replaced."
      :ports="[8000]"
      volume="./plugins:/plugins"
      :env="{ PLUGINS_DIR: '/plugins' }"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/plugins.html', label: 'Plugins in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'httpDumps', text: 'The request behind a card, whole, and ready to send again' },
        { feature: 'mcp', text: 'Connect the agent that writes your plugins' },
        { feature: 'cron', text: 'Notices the job that never started' },
        { feature: 'testing', text: 'Tests that wait for a mail, an SMS or a webhook' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.plugins-page {
  font-family: var(--font-ui);
  color: var(--text);
}

.plugins-page__note {
  margin-top: 12px;
  font-size: 15px;
  color: var(--text-2);
}

.plugins-page__points {
  margin-top: 36px;
}

.plugins-page__also {
  margin-top: 32px;
  font-size: 17px;
}

.plugins-page__links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 32px;
  margin-top: 20px;
}

.plugins-page__shots {
  display: grid;
  gap: 36px;
}

.plugins-page__shots h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
