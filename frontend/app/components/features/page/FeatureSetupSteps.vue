<script setup lang="ts">
import BinaryInstall from '~/components/ui/BinaryInstall.vue'
import InstallPlatformsNote from '~/components/ui/InstallPlatformsNote.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'

// Setup of a feature page: start Buggregator (binary or Docker), then what
// this feature needs, three steps at most.
// `path`: where to click, menu after menu. `code`: one sample, or several as
// tabs (one per framework).
export type FeatureStep = { title: string, text: string, path?: string[], code?: CodeTab | CodeTab[] }

const props = defineProps<{
  // What comes before the start, for example a plugin to install.
  before?: FeatureStep[]
  // The first step: «Start Buggregator» with the binary and Docker, unless
  // the page has a title and samples of its own.
  startTitle?: string
  startText: string
  // A tab `binary` without `code` is the install command.
  startTabs?: CodeTab[]
  // Ports to publish from Docker.
  ports: number[]
  // Variables the feature needs in the container, for example MCP_ENABLED.
  env?: Record<string, string>
  // The same for the binary, where the addresses may differ.
  binaryEnv?: Record<string, string>
  // A folder for the container, and flags for the binary: a database file.
  volume?: string
  binaryArgs?: string
  steps: FeatureStep[]
  docs: { href: string, label: string }
  // Another heading than «Setup in 60 seconds», with its own line under it.
  title?: string
  lead?: string
  // Under the start: the platforms and the link to the setup by an AI agent.
  hasPlatforms?: boolean
}>()

const imageTag = useServerImageTag()
const options = [
  ...props.ports.map(port => `-p 127.0.0.1:${port}:${port}`),
  // On Linux the name of the host is not known to a container by itself.
  ...(Object.values(props.env ?? {}).some(v => v.includes('host.docker.internal')) ? ['--add-host=host.docker.internal:host-gateway'] : []),
  ...Object.entries(props.env ?? {}).map(([name, value]) => `-e ${name}=${value}`),
  ...(props.volume ? [`-v ${props.volume}`] : []),
].join(' ')
const firstTabs = computed<CodeTab[]>(() => props.startTabs ?? [
  { id: 'binary', label: 'Binary' },
  { id: 'docker', label: 'Docker', code: `$ docker run ${options} ghcr.io/buggregator/server:${imageTag.value}` },
])
const allSteps = computed(() => [
  ...(props.before ?? []),
  { title: props.startTitle ?? 'Start Buggregator', text: props.startText, code: firstTabs.value, isStart: true },
  ...props.steps,
].map(step => ({ isStart: false, path: undefined, ...step, tabs: step.code ? [step.code].flat() : [] })))
</script>

<template>
  <FeatureSection id="setup" :title="title ?? 'Setup in 60 seconds'" :lead="lead ?? 'No registration. No account. Start it and point your app at it.'" drawing="connect">
    <ol class="feature-steps">
      <li v-for="(step, i) in allSteps" :key="step.title" class="feature-steps__step">
        <h3><span class="feature-steps__number" aria-hidden="true">{{ i + 1 }}</span>{{ step.title }}</h3>
        <div class="feature-steps__content">
          <p>{{ step.text }}</p>
          <ul v-if="step.path" class="feature-steps__path" aria-label="Where to click">
            <li v-for="place in step.path" :key="place">{{ place }}</li>
          </ul>
          <CodeTabs v-if="step.tabs.length" :tabs="step.tabs" :label="step.isStart ? 'How to run' : step.title" :cta-location="step.isStart ? 'feature_setup' : undefined">
            <template v-if="step.isStart && step.tabs.some(tab => tab.id === 'binary' && !tab.code)" #binary>
              <div class="feature-steps__binary"><BinaryInstall bare :env="binaryEnv" :args="binaryArgs" cta-location="feature_setup" /></div>
            </template>
          </CodeTabs>
          <InstallPlatformsNote v-if="hasPlatforms && step.isStart" />
          <SiteLink v-if="i === allSteps.length - 1" :href="docs.href" class="feature-steps__docs">{{ docs.label }}</SiteLink>
        </div>
      </li>
    </ol>
  </FeatureSection>
</template>

<style scoped>
.feature-steps {
  margin: 0;
  padding: 0;
  list-style: none;
}

.feature-steps__step {
  display: grid;
  grid-template-columns: 350px minmax(0, 1fr);
  gap: 40px;
  align-items: start;
  padding: 40px 0;
  border-top: 1px solid var(--line);
}

.feature-steps h3 {
  display: flex;
  gap: 16px;
  align-items: center;
  font-size: 27px;
  font-weight: 700;
  line-height: 1.1;
}

/* The back of the beetle. */
.feature-steps__number {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 44px;
  border-radius: 5px 5px 18px 18px;
  font-size: 20px;
  letter-spacing: 0;
  color: var(--on-action);
  background: var(--action);
}

.feature-steps__content {
  min-width: 0;
}

.feature-steps__content > p {
  margin-bottom: 14px;
  font-size: 17px;
  line-height: 1.55;
  color: var(--text-2);
}

/* Where to click, menu after menu. */
.feature-steps__path {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 15px;
}

.feature-steps__path + .code-tabs {
  margin-top: 14px;
}

.feature-steps__path li:not(:last-child)::after {
  content: "/";
  margin-left: 10px;
  color: var(--text-3);
}

.feature-steps__binary {
  padding: 16px 18px;
}

.feature-steps__docs {
  margin-top: 6px;
}

@media (max-width: 1239px) {
  .feature-steps__step {
    grid-template-columns: 260px minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .feature-steps__step {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 30px 0;
  }

  .feature-steps h3 {
    font-size: 24px;
  }
}
</style>
