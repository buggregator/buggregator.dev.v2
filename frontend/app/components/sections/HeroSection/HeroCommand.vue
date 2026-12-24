<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The one action of the first screen: run Buggregator on this computer.
// Tabs macOS / Linux / Windows / Docker; the visitor's OS is picked after
// mount (useInstallTarget), Docker on the server and for phones. A binary tab
// shows install + start (bound to 127.0.0.1), Docker one `docker run`.
// Top row: the tabs, Copy on the right at the tabs' size; the command
// takes the whole width below. The lines scroll sideways; they are copied, not read.
// `isMain`: Copy is the blue button of the screen. ctaLocation tells the places of the box apart in analytics. «Get started» adds Docker Compose as one
// more tab of this box (`hasCompose`); it is not remembered as the visitor's OS.
const props = withDefaults(defineProps<{ ctaLocation?: string, hasCompose?: boolean, isMain?: boolean }>(), { ctaLocation: 'hero' })

const { t } = useI18n()
const { trackEvent } = useGtag()
const { copied, copy } = useClipboardCopy()
const { target, select } = useInstallTarget()

type Tab = InstallTarget | 'compose'
const tabs = computed<{ id: Tab, label: string }[]>(() => [
  ...INSTALL_TARGETS,
  ...(props.hasCompose ? [{ id: 'compose' as const, label: 'Compose' }] : []),
])
const isCompose = ref(false)
const tab = computed<Tab>(() => isCompose.value ? 'compose' : target.value)
function pick(next: Tab) {
  isCompose.value = next === 'compose'
  if (next !== 'compose') select(next)
}

const imageTag = useServerImageTag()
// «Get started» lists the HTTP proxy too, so its Docker line publishes 8080.
const dockerLine = computed(() => props.hasCompose
  ? t('hero.command').replace(' ghcr.io/', ' -p 127.0.0.1:8080:8080 ghcr.io/')
  : t('hero.command'))
const binaryOs = computed(() => isCompose.value ? null : binaryOsOf(target.value))
const lines = computed(() => {
  if (isCompose.value) return composeFile(imageTag.value).split('\n')
  return binaryOs.value ? binaryOneLiners(binaryOs.value) : [dockerLine.value]
})
const prompt = computed(() => binaryOs.value ? binaryPrompt(binaryOs.value) : '$')

async function onCopy() {
  if (await copy(lines.value.join('\n'))) {
    trackEvent('copy_install_command', {
      cta_location: props.ctaLocation,
      install_method: isCompose.value ? 'compose' : binaryOs.value ? 'binary' : 'docker',
      platform: tab.value,
    })
  }
}
</script>

<template>
  <div class="cmd" :class="{ 'cmd--main': isMain }" data-tabs>
    <div class="bar">
      <div class="seg" role="group" :aria-label="t('hero.install.os')">
        <button v-for="o in tabs" :key="o.id" type="button" :aria-pressed="tab === o.id" @click="pick(o.id)">{{ o.label }}</button>
      </div>
      <button
        type="button"
        :class="isMain ? 'btn small' : ['copy', { 'is-done': copied }]"
        :aria-label="copied ? t('hero.cta.copied') : t('hero.cta.copy')"
        @click="onCopy"
      >
        <FeatureIcon :name="copied ? 'check' : 'copy'" /><span aria-hidden="true">{{ copied ? t('hero.cta.copied') : t('hero.cta.copy') }}</span>
      </button>
    </div>
    <pre :class="isCompose ? 'cmd__file' : 'long cmd__lines'" tabindex="0" :aria-label="t('hero.install.label')"><span
      v-for="(line, i) in lines"
      :key="`${tab}-${i}`"
      class="ln"
    ><span v-if="!isCompose" class="p" aria-hidden="true">{{ prompt }} </span><CodeText :code="line" :lang="isCompose ? 'config' : 'sh'" />{{ '\n' }}</span></pre>
    <span class="sr-only" aria-live="polite">{{ copied ? t('hero.cta.copied') : '' }}</span>
  </div>
</template>

<style scoped>
/* Two lines tall for every tab, so the box keeps its height when the
   visitor's OS replaces the server-rendered Docker tab after mount. */
.cmd__lines {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 82px;
}
</style>
