<script setup lang="ts">
import BinaryInstall from '~/components/ui/BinaryInstall.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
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
  <FeatureSection id="setup" :title="title ?? 'Setup in 60 seconds'" :lead="lead ?? 'No registration. No account. Start it and point your app at it.'" :width="900">
    <ol class="feature-steps">
      <li v-for="(step, i) in allSteps" :key="step.title" class="feature-steps__step">
        <span class="feature-steps__number" aria-hidden="true">{{ i + 1 }}</span>
        <div class="feature-steps__content">
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
          <ul v-if="step.path" class="feature-steps__path" aria-label="Where to click">
            <li v-for="(place, n) in step.path" :key="place"><FeatureIcon v-if="n" name="chevron-right" /><span>{{ place }}</span></li>
          </ul>
          <CodeTabs v-if="step.tabs.length" :tabs="step.tabs" :label="step.isStart ? 'How to run' : step.title" :cta-location="step.isStart ? 'feature_setup' : undefined">
            <template v-if="step.isStart && step.tabs.some(tab => tab.id === 'binary' && !tab.code)" #binary>
              <div class="feature-steps__binary"><BinaryInstall bare :env="binaryEnv" :args="binaryArgs" cta-location="feature_setup" /></div>
            </template>
          </CodeTabs>
        </div>
      </li>
    </ol>
    <a :href="docs.href" target="_blank" rel="noopener" class="feature-steps__docs">{{ docs.label }} ↗</a>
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
  grid-template-columns: 40px minmax(0, 1fr);
  gap: 24px;
  padding-bottom: 36px;
}

.feature-steps__number {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 5px 5px 17px 17px;
  background: theme('colors.accent.strong');
  font-weight: 700;
  color: var(--on-action);
}

.feature-steps__content h3 {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.35;
}

.feature-steps__content p {
  margin: 4px 0 14px;
  font-size: 16px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.feature-steps__step:last-child .feature-steps__content p:last-child {
  margin-bottom: 0;
}

.feature-steps__path {
  --icon-size: 15px;

  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  line-height: 1.6;
}

.feature-steps__path + .code-tabs {
  margin-top: 12px;
}

.feature-steps__path li {
  display: flex;
  gap: 8px;
  align-items: center;
  color: theme('colors.on-dark.secondary');
}

.feature-steps__path li span:last-child {
  padding: 6px 11px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-surface');
  font-weight: 500;
  color: theme('colors.on-dark.primary');
}

.feature-steps__binary {
  padding: 16px;
}

.feature-steps__docs {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-left: 64px;
  border-radius: 4px;
  font-size: 15px;
  color: theme('colors.accent.DEFAULT');
  text-decoration: none;
}

.feature-steps__docs:hover {
  color: theme('colors.accent.hover');
}

.feature-steps__docs:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

@media (max-width: 767px) {
  .feature-steps__step {
    grid-template-columns: 32px minmax(0, 1fr);
    gap: 14px;
  }

  .feature-steps__number {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  .feature-steps__docs {
    margin-left: 46px;
  }
}
</style>
