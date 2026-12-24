<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { IDE_ICONS } from './ide-icons'
import { ideWindows, portVerdict } from './port-share'

// Two windows of the IDE and one port, or a port for each. The visitor closes
// a window and sees who gets the port.
const PORT_OPTIONS = [{ value: false, label: 'Same port' }, { value: true, label: 'A port for each' }]
const CODE_BARS = [80, 55, 90, 40, 70]

const hasOwnPorts = ref(false)
const open = ref([true, true])
const windows = computed(() => ideWindows(hasOwnPorts.value, open.value))
const verdict = computed(() => portVerdict(hasOwnPorts.value, open.value))
const VERDICT_ICONS = { ok: 'check', warn: 'alert', moved: 'refresh' } as const
</script>

<template>
  <FeatureSection
    class="ports"
    title="Two projects open? Give Trap two ports"
    lead="Dumps of the payment service in the window of the shop: that is one port for two Traps."
    split
  >
    <template #aside>
      <SegmentedButtons v-model="hasOwnPorts" class="ports__choice" :options="PORT_OPTIONS" label="Ports of Trap" />
      <p class="ports__hint">Close a window and see who gets the port. For a port of its own, set Port and URL in the settings of that project, and send its dumps there. With a server there is no port to share: all apps send to one server.</p>
    </template>
    <div class="ports__bench">
      <div v-for="(ide, i) in windows" :key="ide.name" class="window" :class="{ 'window--closed': !ide.isOpen }">
        <p class="window__head">
          <FeatureIcon :svg="IDE_ICONS.code" />{{ ide.name }}
          <button type="button" :aria-label="`${ide.isOpen ? 'Close' : 'Open'} the window of ${ide.name}`" @click="open[i] = !open[i]">
            <FeatureIcon v-if="ide.isOpen" name="times" /><FeatureIcon v-else :svg="IDE_ICONS.plus" />
          </button>
        </p>
        <div v-if="ide.isOpen" class="window__body">
          <div class="window__code" aria-hidden="true"><i v-for="width in CODE_BARS" :key="width" :style="{ width: `${width}%` }" /></div>
          <div class="window__panel">
            <b>:{{ ide.port }}</b>
            <p v-for="dump in ide.dumps" :key="dump">{{ dump }}</p>
          </div>
        </div>
        <p v-else class="window__closed">closed</p>
      </div>
      <p class="ports__verdict" :class="`ports__verdict--${verdict.tone}`" aria-live="polite">
        <FeatureIcon v-if="verdict.tone === 'plain'" :svg="IDE_ICONS.minus" /><FeatureIcon v-else :name="VERDICT_ICONS[verdict.tone]" />
        <span>{{ verdict.text }}</span>
      </p>
    </div>
  </FeatureSection>
</template>

<style scoped>
.ports {
  --split-columns: minmax(0, 5fr) minmax(0, 7fr);
}

.ports__choice {
  margin-top: 22px;
}

.ports__hint {
  margin-top: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.ports__bench {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.window {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}

.window--closed {
  border-style: dashed;
}

.window__head {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  padding: 0 6px 0 14px;
  background: var(--surface-2);
  font-size: 13px;
  font-weight: 600;
}

.window__head button {
  --icon-size: 16px;

  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  margin-left: auto;
  border-radius: 7px;
  color: var(--text-3);
}

.window__head button:hover {
  background: var(--line);
  color: var(--text);
}

.window__head button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.window__body {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  min-height: 190px;
}

.window__code {
  display: grid;
  gap: 9px;
  align-content: start;
  padding: 16px 14px;
}

.window__code i {
  height: 7px;
  border-radius: 4px;
  background: var(--line);
}

.window__panel {
  padding: 12px;
  border-left: 1px solid var(--line);
  background: var(--surface);
  font-size: 12.5px;
  line-height: 1.5;
}

.window__panel b {
  display: block;
  margin-bottom: 8px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
}

.window__panel p {
  margin-bottom: 6px;
  padding: 6px 8px;
  overflow-wrap: anywhere;
  border-radius: 5px;
  background: var(--surface-2);
}

.window__closed {
  display: grid;
  place-items: center;
  min-height: 190px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.ports__verdict {
  --icon-size: 20px;

  display: flex;
  grid-column: 1 / -1;
  gap: 12px;
  align-items: center;
  padding: 14px 18px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  font-size: 14.5px;
  line-height: 1.5;
}

.ports__verdict--ok > .feature-icon {
  color: theme('colors.ok.DEFAULT');
}

.ports__verdict--warn > .feature-icon {
  color: theme('colors.warn.DEFAULT');
}

@media (max-width: 767px) {
  .ports__bench {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .window__head button {
    width: 44px;
    height: 44px;
  }

  .window__body,
  .window__closed {
    min-height: 122px;
  }

  .ports__verdict {
    min-height: 74px;
  }
}
</style>
