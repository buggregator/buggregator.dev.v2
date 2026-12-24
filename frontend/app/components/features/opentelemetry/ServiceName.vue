<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'

// The one name that shows on the three screens, and what they show without it.
const SDKS = [{ value: 'node', label: 'Node.js' }, { value: 'python', label: 'Python' }]
const sdk = ref('node')
const typed = ref('')
const inputId = useId()

const given = computed(() => typed.value.trim())
const name = computed(() => given.value || `unknown_service:${sdk.value}`)
const services = computed(() => sdk.value === 'node' ? 'Node' : 'Python')
</script>

<template>
  <div class="service-name">
    <div>
      <label :for="inputId">OTEL_SERVICE_NAME</label>
      <input :id="inputId" v-model="typed" type="text" placeholder="not set" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="60">
      <SegmentedButtons v-model="sdk" :options="SDKS" label="SDK" class="service-name__sdk" />
      <p class="service-name__note" aria-live="polite">
        <template v-if="given">One name, three screens. You filter by it in each of them.</template>
        <template v-else>Empty is allowed. Then the SDK makes up <code>{{ name }}</code>, and two nameless {{ services }} services look like one.</template>
      </p>
    </div>
    <dl class="service-name__screens" :class="{ 'is-unnamed': !given }">
      <div>
        <dt>Traces</dt>
        <dd><span class="is-failed">error</span><span>POST /api/checkout</span><mark>{{ name }}</mark><span class="service-name__source">OTel</span></dd>
      </div>
      <div>
        <dt>Logs</dt>
        <dd><span class="is-error">Error</span><span class="service-name__source">OTel</span><mark>{{ name }}</mark><span>Payment failed for NW-20418</span></dd>
      </div>
      <div>
        <dt>Metrics</dt>
        <dd><mark>{{ name }}</mark><span class="is-dim">{{ given ? 'a group of charts of its own' : 'one group for all who have no name' }}</span></dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.service-name {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.service-name label {
  display: block;
  margin-bottom: 8px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-ligatures: none;
  line-height: 1;
  color: var(--text-2);
}

.service-name input {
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

.service-name input::placeholder {
  color: theme('colors.on-dark.secondary');
}

.service-name input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 1px;
}

.service-name__sdk {
  margin-top: 12px;
}

.service-name__note {
  min-height: 4.8em;
  margin-top: 12px;
  font-size: 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: theme('colors.on-dark.secondary');
}

.service-name__note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.88em;
  font-weight: 500;
}

.service-name__screens {
  margin: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--surface);
}

.service-name__screens > div {
  display: grid;
  grid-template-columns: 74px minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  padding: 15px 18px;
  border-top: 1px solid var(--line);
}

.service-name__screens > div:first-child {
  border-top: 0;
}

.service-name dt {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-3);
}

.service-name dd {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: center;
  min-width: 0;
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.6;
  color: var(--text-2);
}

.service-name dd > * {
  min-width: 0;
  overflow-wrap: anywhere;
}

.service-name mark {
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--info-bg);
  color: var(--text);
}

.is-unnamed mark {
  background: var(--warn-bg);
  color: var(--warn);
}

.service-name__source {
  padding: 0 5px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 17px;
  color: var(--text-2);
}

.is-failed { color: theme('colors.err.DEFAULT'); }
.is-error { color: var(--err); }
.is-dim { color: var(--text-3); }

@media (max-width: 899px) {
  .service-name {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
}
</style>
