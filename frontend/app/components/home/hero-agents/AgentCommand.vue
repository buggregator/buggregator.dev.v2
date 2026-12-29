<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { agentLines, INSTALL_TARGETS } from '~/data/home-hero-agents'

// Run Buggregator with MCP on, then connect the agent: two lines, two copies.
// `hasSwitch`: the visitor may leave the agent out; then it is the plain
// command. The tabs and the detected OS are those of HeroCommand.
const props = defineProps<{ hasSwitch?: boolean }>()
const { t } = useI18n()
const { trackEvent } = useGtag()
const { target, select } = useInstallTarget()
const run = useClipboardCopy()
const connect = useClipboardCopy()

const withAgent = ref(true)
const os = computed(() => binaryOsOf(target.value))
const lines = computed(() => agentLines(target.value, t('hero.command')))
const runLines = computed(() => {
  if (withAgent.value) return lines.value.run
  return os.value ? binaryOneLiners(os.value) : [t('hero.command')]
})
const prompt = computed(() => (os.value ? binaryPrompt(os.value) : '$'))

async function onCopy(step: 'run' | 'connect') {
  const isRun = step === 'run'
  if (!await (isRun ? run : connect).copy(isRun ? runLines.value.join('\n') : lines.value.connect)) return
  trackEvent(isRun ? 'copy_install_command' : 'copy_connect_command', { cta_location: 'hero', platform: target.value, with_agent: withAgent.value })
}
</script>

<template>
  <div class="cmd cmd--main agent-cmd" data-tabs>
    <div class="bar">
      <div class="seg" role="group" :aria-label="t('hero.install.os')">
        <button v-for="o in INSTALL_TARGETS" :key="o.id" type="button" :aria-pressed="target === o.id" @click="select(o.id)">{{ o.label }}</button>
      </div>
      <label v-if="props.hasSwitch" class="agent-cmd__switch">
        <input v-model="withAgent" type="checkbox" role="switch"><i aria-hidden="true" /><span>My AI agent reads it too</span>
      </label>
    </div>
    <div class="agent-cmd__step">
      <p><b v-if="withAgent">1</b>Run it</p>
      <pre class="long" tabindex="0" :aria-label="t('hero.install.label')"><span v-for="line in runLines" :key="line" class="ln"><span class="p" aria-hidden="true">{{ prompt }} </span><CodeText :code="line" lang="sh" />{{ '\n' }}</span></pre>
      <button type="button" class="btn small" :aria-label="run.copied.value ? t('hero.cta.copied') : t('hero.cta.copy')" @click="onCopy('run')">
        <FeatureIcon :name="run.copied.value ? 'check' : 'copy'" /><span aria-hidden="true">{{ run.copied.value ? 'Copied!' : 'Copy' }}</span>
      </button>
    </div>
    <div v-if="withAgent" class="agent-cmd__step">
      <p><b>2</b>Connect Claude Code</p>
      <pre class="long" tabindex="0" aria-label="How to connect Claude Code"><span class="ln"><span class="p" aria-hidden="true">{{ prompt }} </span><CodeText :code="lines.connect" lang="sh" /></span></pre>
      <button type="button" class="btn small second" :aria-label="connect.copied.value ? t('hero.cta.copied') : t('hero.cta.copy')" @click="onCopy('connect')">
        <FeatureIcon :name="connect.copied.value ? 'check' : 'copy'" /><span aria-hidden="true">{{ connect.copied.value ? 'Copied!' : 'Copy' }}</span>
      </button>
    </div>
    <span class="sr-only" aria-live="polite">{{ run.copied.value || connect.copied.value ? t('hero.cta.copied') : '' }}</span>
  </div>
</template>
