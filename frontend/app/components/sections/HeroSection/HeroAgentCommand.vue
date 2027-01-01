<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CONNECT_CLAUDE } from '~/data/home-hero'

// The command of the first screen (#15074): install Buggregator, large, with the
// line that starts it under it, then connect the AI agent. The switch takes the
// second step away. Docker installs and starts with one line. The tabs and the
// detected OS are those of HeroCommand (useInstallTarget).
const { t } = useI18n()
const { trackEvent } = useGtag()
const { target, select } = useInstallTarget()
const copies = { run: useClipboardCopy(), start: useClipboardCopy(), connect: useClipboardCopy() }
const EVENTS = { run: 'copy_install_command', start: 'copy_start_command', connect: 'copy_connect_command' }

const withAgent = ref(true)
const os = computed(() => binaryOsOf(target.value))
const steps = computed(() => {
  const [install, start] = os.value ? binaryOneLiners(os.value) : [t('hero.command')]
  const agent = { id: 'connect' as const, title: t('hero.agent.connect'), line: CONNECT_CLAUDE, number: 2 }
  return [
    { id: 'run' as const, title: os.value ? t('hero.agent.install') : t('hero.agent.run'), line: install!, number: 1 },
    ...(start ? [{ id: 'start' as const, title: t('hero.agent.start'), line: start, number: null }] : []),
    ...(withAgent.value ? [agent] : []),
  ].map(step => ({ ...step, isCopied: copies[step.id].copied.value }))
})
const prompt = computed(() => os.value ? binaryPrompt(os.value) : '$')

async function onCopy(id: keyof typeof copies, line: string) {
  if (!await copies[id].copy(line)) return
  trackEvent(EVENTS[id], {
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
    <div v-for="step in steps" :key="step.id" class="agent-cmd__step" :class="[`agent-cmd__step--${step.id}`, { 'is-docker': !os }]">
      <p><b v-if="withAgent && step.number">{{ step.number }}</b>{{ step.title }}</p>
      <pre :class="{ long: step.id !== 'run' }" tabindex="0" :aria-label="step.title"><span class="ln"><span class="p" aria-hidden="true">{{ prompt }} </span><CodeText :code="step.line" lang="sh" :breaks-at-slash="step.id === 'run'" /></span></pre>
      <button type="button" class="btn small" :class="{ second: step.id !== 'run' }" :aria-label="`${step.isCopied ? t('hero.cta.copied') : t('hero.cta.copyShort')}: ${step.title}`" @click="onCopy(step.id, step.line)">
        <FeatureIcon :name="step.isCopied ? 'check' : 'copy'" /><span aria-hidden="true">{{ step.isCopied ? t('hero.cta.copied') : t('hero.cta.copyShort') }}</span>
      </button>
    </div>
    <span class="sr-only" aria-live="polite">{{ steps.some(s => s.isCopied) ? t('hero.cta.copied') : '' }}</span>
  </div>
</template>
