<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import GoodToKnow from '~/components/features/jetbrains-plugin/GoodToKnow.vue'
import JetbrainsHero from '~/components/features/jetbrains-plugin/JetbrainsHero.vue'
import PanelScreens from '~/components/features/jetbrains-plugin/PanelScreens.vue'
import PanelSettings from '~/components/features/jetbrains-plugin/PanelSettings.vue'
import ServerOrTrap from '~/components/features/jetbrains-plugin/ServerOrTrap.vue'
import TrapPorts from '~/components/features/jetbrains-plugin/TrapPorts.vue'

// Design #12160. The page's own ideas: an IDE to press Run in, the two
// settings of the plugin with what they show, two projects on one port.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('jetbrains', {
  title: 'JetBrains plugin: Buggregator in a panel of your IDE',
  description: 'See dumps, errors, mails and logs next to your code in PhpStorm, IntelliJ IDEA, WebStorm and other JetBrains IDEs, from your Buggregator server or from Trap.',
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium'],
})

const install: FeatureStep[] = [
  { title: 'Install the plugin', text: 'Or take the .zip from Marketplace: Plugins, the gear, Install Plugin from Disk.', path: ['Settings', 'Plugins', 'Marketplace', 'Buggregator', 'Install'] },
]
const steps: FeatureStep[] = [
  {
    title: 'Point the panel at it',
    text: 'Turn “Run automatically” off and set the URL. Then open the Buggregator panel on the right side.',
    path: ['Settings', 'Languages & Frameworks', 'Buggregator'],
    code: { id: 'url', label: 'URL', lang: 'ini', code: 'http://127.0.0.1:8000' },
  },
  {
    title: 'Send a dump',
    text: 'Your app needs two lines of configuration, the same as without the plugin.',
    code: { id: 'env', label: '.env', lang: 'env', code: '# .env, for dump() of Symfony and Laravel\nVAR_DUMPER_FORMAT=server\nVAR_DUMPER_SERVER=127.0.0.1:9912' },
  },
]
</script>

<template>
  <FeaturePage page="jetbrains" class="jetbrains-page">
    <JetbrainsHero />

    <FeatureSection
      title="Two settings decide what you see"
      lead="The plugin is a browser window inside the IDE: it opens one address. Out of the box that is Trap. For your Buggregator server, change two fields."
    >
      <PanelSettings />
    </FeatureSection>

    <FeatureSection title="Your server, or Trap?" lead="Both show the same kind of page. The difference is who starts it and what it can take.">
      <ServerOrTrap />
    </FeatureSection>

    <FeatureSection
      id="screen" tone="blue"
      title="The whole UI fits into 430 pixels"
      lead="The panel shows the real pages of Buggregator, not a cut-down list. These are shots of 2.23.0 at the width of a panel."
    >
      <PanelScreens />
    </FeatureSection>

    <TrapPorts />

    <FeatureSection title="Good to know">
      <GoodToKnow />
    </FeatureSection>

    <FeatureSetupSteps
      :before="install"
      start-text="Skip this if your team has a server."
      :ports="[8000, 1025, 9912, 9913]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/phpstorm-plugin.html', label: 'The plugin in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'dumps', text: 'Ray and VarDumper, with the line they came from' },
        { feature: 'xdebug', text: 'Step through the code from the same UI' },
        { feature: 'teams', text: 'One server for all the panels' },
        { feature: 'mcp', text: 'Your AI assistant reads the same events' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.jetbrains-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
  background: theme('colors.landing-deepest');
}
</style>
