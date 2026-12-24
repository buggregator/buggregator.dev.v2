<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import PlainSwitch from './PlainSwitch.vue'
import { LOG_LINES, PRINTED, type AppId, type Outcome, type PortChoice, type Protocol } from './otlp-runs'
import { endpointOf, withPort, type OtlpSetup } from './otlp-setup'

// The left side of the hero: the variables of the app, the three choices
// behind them, and what the app prints.
const props = defineProps<{ outcome: Outcome }>()
const setup = defineModel<OtlpSetup>({ required: true })

const APPS: Array<{ value: AppId, label: string }> = [{ value: 'node', label: 'Node.js' }, { value: 'java', label: 'Java' }]
const PROTOCOLS: Array<{ value: Protocol, label: string }> = [{ value: 'http/protobuf', label: 'HTTP' }, { value: 'grpc', label: 'gRPC' }]
const PORTS: Array<{ value: PortChoice, label: string }> = [
  { value: '4317', label: '4317' }, { value: '4318', label: '4318' }, { value: '8000', label: '8000' }, { value: 'none', label: 'not set' },
]
const SCHEMES = [{ value: false, label: 'http' }, { value: true, label: 'https' }]

function part<K extends keyof OtlpSetup>(key: K) {
  return computed({
    get: () => setup.value[key],
    set: (value: OtlpSetup[K]) => { setup.value = { ...setup.value, [key]: value } },
  })
}
const app = part('app')
const protocol = part('protocol')
const isTls = part('isTls')
const isVerbose = part('isVerbose')
const port = computed({
  get: () => setup.value.port,
  set: (value) => { setup.value = withPort(setup.value, value) },
})

const endpoint = computed(() => endpointOf(setup.value))
const canBeQuiet = computed(() => app.value === 'node' && props.outcome !== 'arrives')
const printed = computed(() => props.outcome === 'arrives' || (canBeQuiet.value && !isVerbose.value) ? undefined : PRINTED[app.value][props.outcome])
</script>

<template>
  <div class="otel-app">
    <div class="otel-app__head">
      <h2>Your app, checkout</h2>
      <SegmentedButtons v-model="app" :options="APPS" label="App" tone="app" />
    </div>

    <div class="otel-app__env">
      <p>OTEL_SERVICE_NAME=<span>checkout</span></p>
      <p>OTEL_EXPORTER_OTLP_PROTOCOL=<wbr><b>{{ protocol }}</b></p>
      <p v-if="endpoint">OTEL_EXPORTER_OTLP_ENDPOINT=<wbr><b>{{ endpoint }}</b></p>
      <p v-else class="otel-app__unset"># OTEL_EXPORTER_OTLP_ENDPOINT is not set</p>
    </div>

    <div class="otel-app__choices">
      <span aria-hidden="true">Protocol</span>
      <SegmentedButtons v-model="protocol" :options="PROTOCOLS" label="Protocol" tone="app" />
      <span aria-hidden="true">Port</span>
      <SegmentedButtons v-model="port" :options="PORTS" label="Port" tone="app" />
      <span aria-hidden="true">Scheme</span>
      <fieldset :disabled="port === 'none'">
        <SegmentedButtons v-model="isTls" :options="SCHEMES" label="Scheme" tone="app" />
      </fieldset>
    </div>

    <div class="otel-app__console" role="region" aria-label="What checkout prints" tabindex="0">
      <p v-for="line in LOG_LINES" :key="line.level" class="otel-app__line"><span :class="`is-${line.level.toLowerCase()}`">{{ line.level }}</span>{{ line.text }}</p>
      <p v-if="printed" class="otel-app__printed">{{ printed }}</p>
      <p v-else-if="canBeQuiet" class="otel-app__quiet"><b>That is all.</b> Three signals are lost, and the Node SDK says nothing.</p>
    </div>
    <PlainSwitch v-if="canBeQuiet" v-model="isVerbose" class="otel-app__verbose">OTEL_LOG_LEVEL=error</PlainSwitch>
  </div>
</template>

<style scoped>
.otel-app {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 18px 18px 16px;
  border-right: 1px solid var(--line);
}

.otel-app__head {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
}

.otel-app__head h2 {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.otel-app__env,
.otel-app__console {
  border: 1px solid var(--line);
  border-radius: 10px;
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  overflow-wrap: anywhere;
}

.otel-app__env {
  padding: 10px 13px;
  background: theme('colors.code.bg');
  font-size: 12px;
  line-height: 1.75;
  color: var(--text-2);
}

.otel-app__env p {
  color: theme('colors.code.keyword');
  padding-left: 14px;
  text-indent: -14px;
}

.otel-app__env span {
  color: theme('colors.code.string');
}

.otel-app__env b {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--info-bg);
  font-weight: 500;
  white-space: nowrap;
  text-indent: 0;
  color: var(--text);
}

.otel-app__env .otel-app__unset {
  color: theme('colors.code.comment');
}

.otel-app__choices {
  display: grid;
  grid-template-columns: 78px minmax(0, 1fr);
  gap: 8px 12px;
  align-items: center;
  justify-items: start;
}

.otel-app__choices > span {
  font-size: 13px;
  color: var(--text-2);
}

.otel-app__choices fieldset {
  min-width: 0;
  max-width: 100%;
}

.otel-app__choices fieldset:disabled {
  opacity: 0.45;
}

.otel-app__choices fieldset:disabled :deep(button) {
  cursor: not-allowed;
}

.otel-app__console {
  flex: 1;
  min-height: 126px;
  padding: 12px 14px;
  background: var(--code-bg);
  font-size: 12.5px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.otel-app__console:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.otel-app__line {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.otel-app__line span {
  display: inline-block;
  width: 46px;
}

.is-info { color: var(--ok); }
.is-warn { color: var(--warn); }
.is-error { color: var(--err); }

.otel-app__printed,
.otel-app__quiet {
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px dashed var(--line-strong);
}

.otel-app__printed {
  color: var(--err);
}

.otel-app__quiet {
  font-family: "DM Sans", sans-serif;
  font-size: 14px;
  color: var(--text-2);
}

.otel-app__verbose {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  font-variant-ligatures: none;
}

@media (max-width: 899px) {
  .otel-app {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .otel-app__console {
    min-height: 0;
  }
}

@media (max-width: 599px) {
  .otel-app {
    padding: 14px;
  }

  .otel-app__choices {
    grid-template-columns: minmax(0, 1fr);
    gap: 5px;
    justify-items: stretch;
  }

  .otel-app__choices :deep([role="group"]) {
    display: flex;
  }

  .otel-app__choices :deep([role="group"] button) {
    flex: 1;
    padding: 0 6px;
  }
}
</style>
