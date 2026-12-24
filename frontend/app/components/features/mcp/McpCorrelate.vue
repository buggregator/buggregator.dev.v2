<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import type { FeatureIconName } from '~/data/feature-icons'
import { STARTS, type StartId } from '~/data/mcp-demo'
import { placeSignals, type MatchedBy, type SignalKind } from '~/shared/lib/mcp/correlation'

// One failure from three starting points: what `debug_correlate` returns and
// how sure it is of each line.
const start = ref<StartId>('uuid')
const options = Object.entries(STARTS).map(([value, { label }]) => ({ value: value as StartId, label }))
const signals = computed(() => placeSignals(STARTS[start.value].signals))
// The odd parts stand between backticks: code.
const text = computed(() => STARTS[start.value].text.split('`'))

const ICONS: Record<SignalKind, FeatureIconName> = { transaction: 'trace', log: 'logs', span: 'proxy', exception: 'sentry', mail: 'smtp' }
const MATCHES: Record<MatchedBy, string> = { anchor: 'you started here', trace: 'same request', time: 'close in time' }
</script>

<template>
  <div class="correlate">
    <div class="correlate__bar">
      <SegmentedButtons v-model="start" :options="options" label="Start from" class="correlate__starts" />
      <code class="correlate__call">{{ STARTS[start].call }}</code>
    </div>
    <ol class="correlate__signals">
      <li v-for="(signal, i) in signals" :key="`${start}-${i}`" class="signal" :class="{ 'signal--cause': signal.isCause, 'signal--failed': signal.failed }">
        <time class="signal__time">{{ signal.time }}</time>
        <FeatureIcon :name="ICONS[signal.kind]" class="signal__icon" />
        <div class="signal__title">
          <span class="sr-only">{{ signal.kind }}{{ signal.failed ? ', failed' : '' }}: </span>{{ signal.title }}
          <span v-if="signal.isCause" class="signal__tag signal__tag--warm">likely cause</span>
        </div>
        <div class="signal__track" aria-hidden="true"><i :style="{ left: `${signal.left}%`, width: `${signal.width}%` }" /></div>
        <span class="signal__tag" :class="{ 'signal__tag--warm': signal.matchedBy === 'anchor', 'signal__tag--sure': signal.matchedBy === 'trace' }">{{ MATCHES[signal.matchedBy] }}</span>
      </li>
    </ol>
    <p class="correlate__text" aria-live="polite">
      <b>{{ STARTS[start].fact }}</b><template v-for="(part, i) in text" :key="i"><code v-if="i % 2">{{ part }}</code><template v-else>{{ part }}</template></template>
    </p>
  </div>
</template>

<style scoped>
.correlate {
  padding: 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.correlate__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.correlate code {
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  font-weight: 500;
}

.correlate__call {
  font-size: 13.5px;
  color: theme('colors.code.text');
  overflow-wrap: anywhere;
}

.correlate__signals {
  margin: 0;
  padding: 0;
  list-style: none;
}

.signal {
  display: grid;
  grid-template-columns: 66px 20px minmax(0, 1.15fr) minmax(120px, 0.7fr) 128px;
  gap: 12px;
  align-items: center;
  min-height: 38px;
  padding: 5px 12px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 14.5px;
  line-height: 1.4;
}

.signal:first-child {
  border-top: 0;
}

.signal--cause {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.signal__time {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  text-align: right;
  color: theme('colors.on-dark.secondary');
}

.signal--cause .signal__time {
  color: theme('colors.code.text');
}

.signal__icon {
  --icon-size: 17px;

  color: theme('colors.on-dark.secondary');
}

.signal--failed .signal__icon,
.signal--failed .signal__title {
  color: var(--err);
}

.signal__title {
  overflow-wrap: anywhere;
}

.signal__track {
  position: relative;
  height: 14px;
  border-radius: 3px;
  background: theme('colors.landing-base');
}

.signal__track i {
  position: absolute;
  top: 3px;
  min-width: 8px;
  height: 8px;
  border-radius: 2px;
  background: theme('colors.accent.DEFAULT');
}

.signal--failed .signal__track i {
  background: var(--err);
}

.signal__tag {
  display: inline-flex;
  justify-self: start;
  padding: 0 6px;
  border: 1px solid var(--line);
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  color: var(--text-3);
}

.signal__tag--warm {
  border-color: var(--warn-line);
  background: var(--warn-bg);
  color: var(--warn);
}

.signal__tag--sure {
  border-color: var(--ok-line);
  background: var(--ok-bg);
  color: var(--ok);
}

.correlate__text {
  margin-top: 16px;
  font-size: 15.5px;
  line-height: 1.55;
  color: theme('colors.code.text');
}

.correlate__text b {
  font-weight: 700;
  color: var(--text);
}

.correlate__text code {
  font-size: 0.92em;
}

@media (max-width: 899px) {
  .signal {
    grid-template-columns: 58px 18px minmax(0, 1fr) auto;
    gap: 4px 10px;
  }

  .signal__track {
    display: none;
  }
}

@media (max-width: 599px) {
  .correlate {
    padding: 14px;
  }

  .correlate__starts {
    width: 100%;
  }

  .correlate__starts :deep(button) {
    flex: 1;
    padding: 0 4px;
  }

  .signal {
    grid-template-columns: 18px minmax(0, 1fr) auto;
    padding: 9px 6px;
  }

  .signal__title {
    grid-column: 2 / -1;
  }

  .signal__time {
    order: 3;
    grid-column: 2;
    text-align: left;
  }

  .signal > .signal__tag {
    order: 4;
    grid-column: 3;
  }
}
</style>
