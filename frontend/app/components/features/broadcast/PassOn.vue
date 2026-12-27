<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { FEATURE_ICONS, SITE_ICONS } from '~/data/feature-icons'
import { BROADCAST_ICONS } from './broadcast-icons'
import { PIPES, type PipeId } from './pipes'

// Where the event goes: kept only, passed on to the real server, or stopped
// because that server is down.
const mode = ref<PipeId>('on')
const pipe = computed(() => PIPES[mode.value])

const MODES = [{ value: 'off', label: 'Take only' }, { value: 'on', label: 'Pass on' }, { value: 'down', label: 'Reverb is down' }] as const
const ICONS = { backend: SITE_ICONS.terminal, buggregator: FEATURE_ICONS.broadcast, reverb: BROADCAST_ICONS.bolt, browser: BROADCAST_ICONS.desktop }
const ORDER_STEPS = 4

const pipeBox = ref<HTMLElement | null>(null)
const isOnScreen = useOnScreen(pipeBox)
</script>

<template>
  <div>
    <div class="pass-on__bar">
      <SegmentedButtons v-model="mode" :options="MODES" label="What happens to the event" />
      <p aria-live="polite">{{ pipe.summary }}</p>
    </div>
    <ol ref="pipeBox" class="pass-on__pipe" :class="{ 'is-away': !isOnScreen }">
      <li v-for="node in pipe.nodes" :key="node.id" class="node" :class="[node.line && `node--${node.line}`, node.look && `node--${node.look}`]">
        <h3><FeatureIcon :svg="ICONS[node.id]" />{{ node.title }}</h3>
        <p>{{ node.text }}</p>
        <div class="node__value">
          <code v-if="node.value">{{ node.value }}</code>
          <span v-if="node.progress" class="node__steps" aria-hidden="true"><i v-for="n in ORDER_STEPS" :key="n" :class="{ 'is-done': n <= node.progress }" /></span>
          <small :class="node.tone && `node__note--${node.tone}`">{{ node.note }}</small>
        </div>
        <span v-if="node.line === 'go'" class="node__event" aria-hidden="true" />
        <FeatureIcon v-if="node.line === 'stop'" class="node__stop" :svg="BROADCAST_ICONS.times" />
      </li>
    </ol>
    <dl class="pass-on__answer">
      <dt>Your app gets</dt>
      <dd><code>{{ pipe.answer }}</code></dd>
      <dt>Buggregator keeps</dt>
      <dd>{{ pipe.kept }}</dd>
    </dl>
  </div>
</template>

<style scoped>
.pass-on__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.pass-on__bar p {
  font-size: 15px;
  color: theme('colors.code.text');
}

.pass-on__pipe {
  --gap: 92px;

  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--gap);
  margin: 20px 0 0;
  padding: 34px 30px 30px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
  list-style: none;
}

.node {
  position: relative;
  min-height: 142px;
  padding: 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: theme('colors.landing-base');
}

.node h3 {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.node h3 .feature-icon {
  color: theme('colors.accent.DEFAULT');
}

.node p {
  margin-top: 7px;
  font-size: 14px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.node--idle {
  border-style: dashed;
}

.node--idle h3,
.node--idle h3 .feature-icon {
  color: var(--text-3);
}

.node--dead {
  border-color: theme('colors.err.DEFAULT');
}

.node__value {
  display: grid;
  gap: 3px;
  align-content: center;
  min-height: 64px;
  margin-top: 14px;
  padding: 11px 12px;
  border-radius: 8px;
  background: theme('colors.code.bg');
}

.node__value code {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text);
}

.node__value small {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.node__value .node__note--ok { color: theme('colors.ok.DEFAULT'); }
.node__value .node__note--warn { color: theme('colors.warn.DEFAULT'); }
.node__value .node__note--error { color: theme('colors.err.DEFAULT'); }

.node__steps {
  display: flex;
  gap: 22px;
  margin: 3px 0;
}

.node__steps i {
  position: relative;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: theme('colors.landing-border-hover');
}

.node__steps i + i::before {
  position: absolute;
  top: 7px;
  right: 16px;
  width: 22px;
  height: 2px;
  background: inherit;
  content: "";
}

.node__steps .is-done {
  background: theme('colors.ok.DEFAULT');
}

/* The line to the next node, the event running along it, the cross where it stops. */
.node:not(:last-child)::after {
  position: absolute;
  top: 50%;
  left: calc(100% + 10px);
  width: calc(var(--gap) - 20px);
  border-top: 2px dashed theme('colors.landing-border-hover');
  content: "";
}

.node--go:not(:last-child)::after {
  border-top: 2px solid theme('colors.ok.DEFAULT');
}

.node--stop:not(:last-child)::after {
  border-color: theme('colors.err.DEFAULT');
}

.node__event {
  position: absolute;
  top: 50%;
  left: calc(100% + 10px);
  width: 12px;
  height: 12px;
  margin-top: -5px;
  border-radius: 50%;
  background: theme('colors.ok.DEFAULT');
  animation: pass-on-run 1.8s linear 6 both;
}

@keyframes pass-on-run {
  0% { opacity: 0; transform: translateX(0); }
  15%, 85% { opacity: 1; }
  100% { opacity: 0; transform: translateX(calc(var(--gap) - 32px)); }
}

.node__stop {
  --icon-size: 24px;

  position: absolute;
  z-index: 1;
  top: 50%;
  left: calc(100% + var(--gap) / 2 - 12px);
  margin-top: -11px;
  border-radius: 50%;
  background: theme('colors.landing-surface');
  color: theme('colors.err.DEFAULT');
}

.pass-on__answer {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 8px 24px;
  align-items: baseline;
  margin: 20px 0 0;
  padding: 18px 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  font-size: 15px;
}

.pass-on__answer dt {
  font-weight: 600;
}

.pass-on__answer dd {
  margin: 0;
}

.pass-on__answer code {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  color: theme('colors.code.text');
}

@media (max-width: 1279px) {
  .pass-on__pipe {
    --gap: 64px;

    padding: 26px 20px;
  }

  .node {
    padding: 13px;
  }

  .node__steps {
    gap: 14px;
  }

  .node__steps i + i::before {
    width: 14px;
  }
}

@media (max-width: 899px) {
  .pass-on__pipe {
    --gap: 44px;

    grid-template-columns: minmax(0, 1fr);
  }

  .node {
    min-height: 0;
  }

  .node:not(:last-child)::after {
    top: calc(100% + 6px);
    left: 28px;
    width: 0;
    height: 32px;
    border-top: 0;
    border-left: 2px dashed theme('colors.landing-border-hover');
  }

  .node--go:not(:last-child)::after {
    border-top: 0;
    border-left: 2px solid theme('colors.ok.DEFAULT');
  }

  .node--stop:not(:last-child)::after {
    border-color: theme('colors.err.DEFAULT');
  }

  .node__event {
    top: calc(100% + 4px);
    left: 23px;
    margin: 0;
    animation-name: pass-on-drop;
  }

  @keyframes pass-on-drop {
    0% { opacity: 0; transform: translateY(0); }
    15%, 85% { opacity: 1; }
    100% { opacity: 0; transform: translateY(24px); }
  }

  .node__stop {
    top: calc(100% + 10px);
    left: 17px;
    margin: 0;
  }

  .pass-on__answer {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }

  .pass-on__answer dd + dt {
    margin-top: 10px;
  }
}

@media (max-width: 767px) {
  .pass-on__bar p {
    min-height: 72px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .node__event {
    display: none;
  }
}
</style>
