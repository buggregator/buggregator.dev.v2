<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CheckRow from './CheckRow.vue'
import { clusterObjects, FIRST_CHOICES, HELM_CHOICES, helmCommand, helmError, type HelmChoices } from './helm'
import { INGRESS_YAML, SSO_YAML } from './samples'
import { TEAM_ICONS } from './team-icons'

// Tick what you need: the objects in the cluster and the command for them.
const choices = reactive<HelmChoices>({ ...FIRST_CHOICES })
const objects = computed(() => clusterObjects(choices))
const error = computed(() => helmError(choices))
const tabs = computed<CodeTab[]>(() => [
  { id: 'command', label: 'Command', code: helmCommand(choices) },
  { id: 'ingress', label: 'ingress.yaml', lang: 'config', code: INGRESS_YAML },
  { id: 'sso', label: 'sso.yaml', lang: 'config', code: SSO_YAML },
])
</script>

<template>
  <div class="cluster">
    <div role="group" aria-label="What you need">
      <CheckRow v-for="choice in HELM_CHOICES" :key="choice.id" v-model="choices[choice.id]" :title="choice.title" :text="choice.text" />
    </div>
    <div>
      <div class="cluster__map">
        <p class="cluster__name">your cluster</p>
        <div aria-live="polite">
          <div v-if="error" class="cluster__error">
            <b><FeatureIcon name="times" />Nothing is installed</b>
            <code>{{ error }}</code>
          </div>
          <ul v-else>
            <li v-for="object in objects" :key="object.title" :class="object.tone && `is-${object.tone}`">
              <b><FeatureIcon :svg="TEAM_ICONS[object.icon]" />{{ object.title }}<span>{{ object.kind }}</span></b>
              <p><CodeWords :text="object.text" /></p>
            </li>
          </ul>
        </div>
      </div>
      <CodeTabs class="cluster__code" :tabs="tabs" label="Helm" is-wrapped />
    </div>
  </div>
</template>

<style scoped>
.cluster {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 28px;
  align-items: start;
}

.cluster > * {
  min-width: 0;
}

.cluster__map {
  padding: 18px;
  border: 1px dashed theme('colors.landing-border-hover');
  border-radius: 16px;
  background: var(--surface);
}

.cluster__name {
  margin-bottom: 14px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.cluster__map ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cluster__map li,
.cluster__error {
  padding: 14px 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  font-size: 14px;
  line-height: 1.5;
}

.cluster__map b {
  --icon-size: 18px;

  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 4px;
  font-weight: 600;
}

.cluster__map b .feature-icon {
  color: theme('colors.accent.DEFAULT');
}

.cluster__map b > span:last-child:not(.feature-icon) {
  min-width: 0;
  margin-left: auto;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 400;
  text-align: right;
  color: theme('colors.on-dark.secondary');
}

.cluster__map li p {
  font-size: 13.5px;
  color: theme('colors.on-dark.secondary');
}

.cluster__map li.is-pod {
  grid-column: 1 / -1;
  border-color: var(--info-line);
  background: var(--info-bg);
}

.cluster__map li.is-pod p,
.cluster__map li.is-pod b > span:last-child {
  color: var(--text-2);
}

.cluster__map li.is-added {
  border-color: var(--ok-line);
}

.cluster__error {
  border-color: theme('colors.err.DEFAULT');
  background: var(--err-bg);
}

.cluster__error b .feature-icon {
  color: theme('colors.err.DEFAULT');
}

.cluster__error code {
  display: block;
  padding-top: 6px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.7;
  overflow-wrap: anywhere;
  color: var(--err);
}

.cluster__code {
  margin-top: 14px;
}

.cluster__code :deep(pre) {
  min-height: 120px;
}

@media (max-width: 999px) {
  .cluster {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .cluster__map {
    padding: 14px;
  }

  .cluster__map ul {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
