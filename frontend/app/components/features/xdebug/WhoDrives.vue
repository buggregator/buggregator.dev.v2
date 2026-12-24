<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import AgentCalls from './AgentCalls.vue'
import ControlButton from './ControlButton.vue'
import { CONTROLS } from './controls'
import { XDEBUG_ICONS } from './icons'

// One of three steps through the script: the IDE, the visitor or an agent.
type Driver = 'ide' | 'you' | 'agent'
const OPTIONS: Array<{ value: Driver, label: string }> = [
  { value: 'ide', label: 'The IDE answers' },
  { value: 'you', label: 'No IDE' },
  { value: 'agent', label: 'An agent' },
]
const DRIVERS: Array<{ id: Driver, name: string, text: string }> = [
  { id: 'ide', name: 'PhpStorm, VS Code', text: 'port 9004' },
  { id: 'you', name: 'The Xdebug page', text: 'in your browser' },
  { id: 'agent', name: 'Claude Code, Cursor', text: 'over MCP' },
]
const HUB: Record<Driver, string> = { ide: 'reads and passes it on', you: 'waits for your step', agent: 'waits for the agent' }

const driver = ref<Driver>('agent')
</script>

<template>
  <div class="drivers">
    <SegmentedButtons v-model="driver" :options="OPTIONS" label="Who drives" />

    <div class="drivers__flow">
      <div class="drivers__node"><b>PHP</b><span>Xdebug, port 9003</span></div>
      <i />
      <div class="drivers__node drivers__node--hub"><b>Buggregator</b><span>{{ HUB[driver] }}</span></div>
      <i class="drivers__wire--on" />
      <ul>
        <li v-for="node in DRIVERS" :key="node.id" class="drivers__node" :class="{ 'drivers__node--on': node.id === driver }">
          <b>{{ node.name }}</b><span>{{ node.text }}</span>
        </li>
      </ul>
    </div>

    <div class="drivers__text" aria-live="polite">
      <template v-if="driver === 'ide'">
        <p class="drivers__bar"><span class="drivers__chip"><FeatureIcon :svg="XDEBUG_ICONS.lock" />Driven by your IDE</span></p>
        <p>The IDE steps and keeps its breakpoints. On the page you see the same line, stack and variables, and you can show them to a colleague. The buttons are hidden, so two people never step at once.</p>
      </template>
      <template v-else-if="driver === 'you'">
        <p class="drivers__bar" aria-hidden="true"><ControlButton v-for="{ command, look } in CONTROLS" :key="command" v-bind="look" is-picture /></p>
        <p>You step on the page. Breakpoints are saved: every new session gets them before the script starts. Stop at a line, or type a class such as <code>RuntimeException</code> to stop where it is thrown. <code>*</code> stops on every exception.</p>
      </template>
      <template v-else>
        <AgentCalls />
        <p>Six calls. The candle cost 1000 cents, and two steps later it costs 2800. Agents may step by default; <code>allow_control: false</code> lets them only read. Running PHP expressions is off until you turn it on.</p>
      </template>
    </div>
  </div>
</template>

<style scoped>
.drivers {
  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.drivers__flow {
  display: grid;
  grid-template-columns: 190px 1fr 230px 1fr 240px;
  align-items: center;
  margin: 24px 0;
}

.drivers__flow > i {
  height: 2px;
  background: theme('colors.landing-border-hover');
}

.drivers__flow > .drivers__wire--on {
  background: theme('colors.accent.DEFAULT');
}

.drivers__flow ul {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.drivers__node {
  padding: 12px 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.landing-base');
  line-height: 1.4;
}

.drivers__node b {
  display: block;
  font-size: 15px;
  font-weight: 600;
}

.drivers__node span {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.drivers__node--hub {
  border-color: theme('colors.accent.DEFAULT');
}

li.drivers__node:not(.drivers__node--on) b {
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.drivers__node--on {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.drivers__node--on span {
  color: #c3cad5;
}

.drivers__text {
  padding-top: 22px;
  border-top: 1px solid theme('colors.landing-border');
}

.drivers__text > p {
  max-width: 52em;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.drivers__text code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
}

.drivers__text > .drivers__bar {
  display: flex;
  gap: 4px;
  align-items: center;
  width: fit-content;
  max-width: 100%;
  margin-bottom: 16px;
  padding: 6px 8px;
  overflow: hidden;
  border: 1px solid var(--xd-line);
  border-radius: 9px;
  background: var(--xd-bar);
}

.drivers__chip {
  --icon-size: 14px;

  display: inline-flex;
  gap: 7px;
  align-items: center;
  padding: 4px 12px;
  border: 1px dashed #6b7280;
  border-radius: 99px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
}

@media (max-width: 1199px) {
  .drivers__flow {
    grid-template-columns: 160px 1fr 190px 1fr 220px;
  }
}

@media (max-width: 899px) {
  .drivers__flow {
    grid-template-columns: minmax(0, 1fr);
  }

  .drivers__flow > i {
    width: 2px;
    height: 16px;
    margin-left: 24px;
  }
}

@media (max-width: 767px) {
  .drivers {
    padding: 16px;
  }
}
</style>
