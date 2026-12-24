<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import ExampleChips from './ExampleChips.vue'
import SignalRoute from './SignalRoute.vue'
import { PATH_EXAMPLES, routesFor, type EndpointVariable } from './otlp-path'

// Type the address as in your .env: three requests of the SDK, and where each
// one ends. The text stays on the page, nothing is sent.
const VARIABLES: Array<{ value: EndpointVariable, label: string }> = [
  { value: 'all', label: 'OTEL_EXPORTER_OTLP_ENDPOINT' },
  { value: 'one', label: 'OTEL_EXPORTER_OTLP_TRACES_ENDPOINT' },
]
const START = PATH_EXAMPLES[1]!

const variable = ref<EndpointVariable>(START.variable)
const address = ref(START.address)
const routes = computed(() => routesFor(variable.value, address.value))
const dumpPath = computed(() => routes.value.find(r => r.verdict.dumpPath)?.verdict.dumpPath)
const current = computed(() => PATH_EXAMPLES.findIndex(e => e.variable === variable.value && e.address === address.value.trim()))
const inputId = useId()

function pick(index: number) {
  const example = PATH_EXAMPLES[index]!
  variable.value = example.variable
  address.value = example.address
}
</script>

<template>
  <div class="path-rules">
    <ExampleChips :examples="PATH_EXAMPLES" :current="current" label="Examples" @pick="pick" />
    <div class="path-rules__fields">
      <div>
        <p class="path-rules__label" aria-hidden="true">Variable</p>
        <SegmentedButtons v-model="variable" :options="VARIABLES" label="Variable" class="path-rules__variable" />
      </div>
      <div>
        <label :for="inputId" class="path-rules__label">Address, over HTTP</label>
        <input :id="inputId" v-model="address" type="text" inputmode="url" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="120">
      </div>
    </div>
    <ul class="path-rules__routes" aria-live="polite">
      <SignalRoute v-for="route in routes" :key="route.signal" :route="route" />
    </ul>
    <div v-if="dumpPath" class="path-rules__dump">
      <p><span class="path-rules__kind">HTTP dump</span></p>
      <p>POST <b>{{ dumpPath }}</b> <span>OTel-OTLP-Exporter-JavaScript/0.303.0</span></p>
      <p>The SDK gets 200 and stays content. The path of the dump tells you what to fix.</p>
    </div>
  </div>
</template>

<style scoped>
.path-rules {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

.path-rules__fields {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: end;
}

.path-rules__label {
  display: block;
  margin-bottom: 7px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.path-rules__variable :deep(button) {
  min-height: 40px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
}

.path-rules input {
  width: 100%;
  min-height: 46px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  font-variant-ligatures: none;
  color: var(--text);
}

.path-rules input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 1px;
}

.path-rules__routes {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
  list-style: none;
}

.path-rules__dump {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px 16px;
  align-items: center;
  padding: 14px 18px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.6;
  color: var(--text-2);
}

.path-rules__dump p {
  min-width: 0;
  overflow-wrap: anywhere;
}

.path-rules__dump p:last-child {
  grid-column: 1 / -1;
  font-family: "DM Sans", sans-serif;
  font-size: 15px;
  line-height: 1.5;
  color: var(--text-2);
}

.path-rules__dump b {
  margin-right: 8px;
  font-weight: 500;
  color: var(--text);
}

.path-rules__dump b + span {
  color: var(--text-3);
}

.path-rules__kind {
  display: inline-block;
  padding: 0 5px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 17px;
  white-space: nowrap;
  color: var(--text-2);
}

@media (max-width: 899px) {
  .path-rules__fields {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .path-rules__variable {
    display: grid;
  }

  .path-rules__variable :deep(button) {
    min-height: 44px;
  }
}
</style>
