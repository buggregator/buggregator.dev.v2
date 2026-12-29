<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CONNECT_CLAUDE } from '~/data/home-hero'

// The command of the first screen in two steps: run Buggregator, connect the
// AI agent. The switch takes the second step away. The tabs and the detected
// OS are those of HeroCommand (useInstallTarget).
const { t } = useI18n()
const { trackEvent } = useGtag()
const { target, select } = useInstallTarget()
const run = useClipboardCopy()
const connect = useClipboardCopy()

const withAgent = ref(true)
const os = computed(() => binaryOsOf(target.value))
const prompt = computed(() => os.value ? binaryPrompt(os.value) : '$')
const steps = computed(() => [
  { id: 'run', title: t('hero.agent.run'), lines: os.value ? binaryOneLiners(os.value) : [t('hero.command')], isCopied: run.copied.value },
  ...(withAgent.value ? [{ id: 'connect', title: t('hero.agent.connect'), lines: [CONNECT_CLAUDE], isCopied: connect.copied.value }] : []),
])

async function onCopy(id: string, lines: string[]) {
  const isRun = id === 'run'
  if (!await (isRun ? run : connect).copy(lines.join('\n'))) return
  trackEvent(isRun ? 'copy_install_command' : 'copy_connect_command', {
    cta_location: 'hero',
    install_method: os.value ? 'binary' : 'docker',
    platform: target.value,
    with_agent: withAgent.value,
  })
}
</script>

<template>
  <div class="cmd agent-cmd" data-tabs>
    <div class="bar">
      <div class="seg" role="group" :aria-label="t('hero.install.os')">
        <button v-for="o in INSTALL_TARGETS" :key="o.id" type="button" :aria-pressed="target === o.id" @click="select(o.id)">{{ o.label }}</button>
      </div>
      <label class="agent-cmd__switch">
        <input v-model="withAgent" type="checkbox" role="switch"><i aria-hidden="true" /><span>{{ t('hero.agent.switch') }}</span>
      </label>
    </div>
    <div v-for="(step, i) in steps" :key="step.id" class="agent-cmd__step" :class="`agent-cmd__step--${step.id}`">
      <p><b v-if="withAgent">{{ i + 1 }}</b>{{ step.title }}</p>
      <pre class="long" tabindex="0" :aria-label="step.title"><span v-for="line in step.lines" :key="line" class="ln"><span class="p" aria-hidden="true">{{ prompt }} </span><CodeText :code="line" lang="sh" />{{ '\n' }}</span></pre>
      <button type="button" class="btn small" :class="{ second: step.id === 'connect' }" :aria-label="`${step.isCopied ? t('hero.cta.copied') : t('hero.cta.copyShort')}: ${step.title}`" @click="onCopy(step.id, step.lines)">
        <FeatureIcon :name="step.isCopied ? 'check' : 'copy'" /><span aria-hidden="true">{{ step.isCopied ? t('hero.cta.copied') : t('hero.cta.copyShort') }}</span>
      </button>
    </div>
    <span class="sr-only" aria-live="polite">{{ steps.some(s => s.isCopied) ? t('hero.cta.copied') : '' }}</span>
  </div>
</template>
