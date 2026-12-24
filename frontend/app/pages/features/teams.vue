<script setup lang="ts">
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import ClusterBuilder from '~/components/features/teams/ClusterBuilder.vue'
import ProjectWord from '~/components/features/teams/ProjectWord.vue'
import RestartServer from '~/components/features/teams/RestartServer.vue'
import SharedAnswers from '~/components/features/teams/SharedAnswers.vue'
import TeamDoor from '~/components/features/teams/TeamDoor.vue'
import TeamLimits from '~/components/features/teams/TeamLimits.vue'
import TeamsHero from '~/components/features/teams/TeamsHero.vue'
import { RUN_TABS, SENTRY_ENV, SIGN_IN_TABS } from '~/components/features/teams/samples'

// Design #12160. The page's own ideas: two people at one server, side by side;
// five people at a door that only a list can lock.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('teams', {
  title: 'Buggregator for a team: projects, single sign-on, Kubernetes',
  description: 'Share Buggregator with your team. Organize events by project, control access with single sign-on and deploy with Helm.',
})

const steps: FeatureStep[] = [
  { title: 'Turn sign-in on, with a list', text: 'Give the provider the callback address, copy the client id and secret. Save this as sso.env next to compose.yaml and run docker compose up -d again.', code: SIGN_IN_TABS },
  { title: 'Give each app its word', text: 'Then send one error. The project is in everyone’s menu.', code: { id: 'sentry', label: 'Sentry', lang: 'env', code: SENTRY_ENV } },
]
</script>

<template>
  <FeaturePage page="teams" class="teams-page">
    <TeamsHero />

    <FeatureSection title="Sign-in is not a lock. The list is" lead="The provider says who somebody is. Who may come in is up to you. Five people try the door; change the rules and watch where they end up.">
      <TeamDoor />
    </FeatureSection>

    <FeatureSection title="The project is a word in the address">
      <template #lead>No keys to create, no form to fill in. Put the word where the client already takes a name. Here <code>bugs</code> is the server in your network.</template>
      <ProjectWord />
    </FeatureSection>

    <FeatureSection title="Restart it. What is left?" lead="A shared server gets updated, moved, rebooted. Two settings decide what your team finds afterwards.">
      <RestartServer />
    </FeatureSection>

    <FeatureSection id="cluster" title="One command on Kubernetes" lead="No database to run next to it. Tick what you need and see what the chart puts into your cluster.">
      <ClusterBuilder />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="Two questions every shared server gets">
      <SharedAnswers />
    </FeatureSection>

    <FeatureSection title="Good to know before you share it">
      <TeamLimits />
    </FeatureSection>

    <FeatureSetupSteps
      title="Setup for a team"
      lead="One server, one list, one word per app."
      start-title="Start it where everyone can reach it"
      start-text="A small virtual machine will do. Browsers come through your HTTPS proxy, apps in your network use the ports directly."
      :start-tabs="RUN_TABS"
      :ports="[8000, 1025, 9912, 9913]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/sso.html', label: 'Single sign-on in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'webhooks', text: 'Let the server tell n8n or your script' },
        { feature: 'feedFilters', text: 'In a shared feed, see only what is yours' },
        { feature: 'testing', text: 'Tests wait for a mail on the shared server' },
        { feature: 'mcp', text: 'Your assistant reads the same events' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.teams-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}
</style>
