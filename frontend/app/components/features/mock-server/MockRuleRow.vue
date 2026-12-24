<script setup lang="ts">
import { MOCK_ICONS } from '~/components/features/mock-server/mock-icons'
import StatusCode from '~/components/features/page/StatusCode.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { RULE_NOTES } from '~/data/mock-demo'
import type { MockRule } from '~/shared/lib/mock/match'

// One rule: what it wants, what it said to the call, its place and its switch.
const props = defineProps<{
  rule: MockRule
  number: number
  state: 'passed' | 'hit' | 'later'
  outcome: string
  isLast: boolean
}>()
const emit = defineEmits<{ move: [by: -1 | 1], switch: [] }>()

const title = computed(() => `rule ${props.number}, ${props.rule.name}`)
const up = useTemplateRef<HTMLButtonElement>('up')
const down = useTemplateRef<HTMLButtonElement>('down')

/** Focus the arrow of this direction; at the end of the list, the other one. */
function focusArrow(by: -1 | 1) {
  const [wanted, other] = by < 0 ? [up.value, down.value] : [down.value, up.value]
  const arrow = wanted?.disabled ? other : wanted
  arrow?.focus()
}
defineExpose({ focusArrow })
</script>

<template>
  <li class="rule" :class="[`rule--${state}`, { 'rule--off': !rule.enabled }]">
    <span class="rule__number"><FeatureIcon v-if="state === 'hit'" name="check" /><template v-else>{{ number }}</template></span>
    <div class="rule__text">
      <p><em>{{ rule.method }}</em><span>{{ rule.path }}</span></p>
      <small>{{ RULE_NOTES[rule.name] }} · <b>{{ outcome }}</b></small>
    </div>
    <StatusCode class="rule__status" :status="rule.status" />
    <div class="rule__controls">
      <button ref="up" type="button" :disabled="number === 1" :aria-label="`Move ${title}, up`" @click="emit('move', -1)">
        <FeatureIcon :svg="MOCK_ICONS['arrow-up']" />
      </button>
      <button ref="down" type="button" :disabled="isLast" :aria-label="`Move ${title}, down`" @click="emit('move', 1)">
        <FeatureIcon :svg="MOCK_ICONS['arrow-down']" />
      </button>
      <button type="button" class="rule__switch" role="switch" :aria-checked="rule.enabled" :aria-label="`Turn on ${title}`" @click="emit('switch')" />
    </div>
  </li>
</template>

<style scoped>
.rule {
  position: relative;
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr) auto auto;
  gap: 4px 12px;
  align-items: center;
  min-height: 70px;
  padding: 9px 10px 9px 0;
  border: 1px solid transparent;
  border-radius: 10px;
}

/* The line of the call, down to the rule that catches it. */
.rule::before {
  content: "";
  position: absolute;
  top: -1px;
  bottom: -1px;
  left: 12px;
  border-left: 2px solid theme('colors.accent.DEFAULT');
}

.rule:first-child::before {
  top: -12px;
}

.rule--hit::before {
  bottom: 50%;
}

.rule--later::before {
  border-left: 2px dashed var(--line);
}

.rule__number {
  --icon-size: 14px;

  position: relative;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 2px solid theme('colors.accent.DEFAULT');
  border-radius: 50%;
  background: var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 600;
  color: theme('colors.accent.hover');
}

.rule__number :deep(svg) {
  stroke-width: 3;
}

.rule--later .rule__number {
  border-color: var(--line-strong);
  color: var(--text-2);
}

.rule--hit {
  background: var(--accent-soft);
}

.rule--hit .rule__number {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.rule__text {
  min-width: 0;
}

.rule__text p {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 20px;
}

.rule__text em {
  padding: 0 5px;
  border-radius: 3px;
  background: var(--line);
  font-size: 11.5px;
  font-style: normal;
  font-weight: 600;
  color: var(--text);
}

.rule__text small {
  display: block;
  margin-top: 3px;
  font-size: 13px;
  line-height: 19px;
  overflow-wrap: anywhere;
  color: var(--text-3);
}

.rule__text b {
  font-weight: 500;
  color: var(--text-2);
}

.rule--hit .rule__text b {
  color: var(--accent-text);
}

.rule--off .rule__text p {
  opacity: 0.6;
  text-decoration: line-through;
}

.rule__status {
  align-self: center;
  font-size: 13px;
  line-height: 22px;
}

.rule__controls {
  display: flex;
  gap: 2px;
  align-items: center;
}

.rule__controls button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 7px;
  color: var(--text-3);
}

.rule__controls button:hover:not(:disabled) {
  background: var(--line);
  color: var(--text);
}

.rule__controls button:disabled {
  opacity: 0.35;
  cursor: default;
}

.rule__controls button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.rule__controls .rule__switch,
.rule__controls .rule__switch:hover:not(:disabled) {
  position: relative;
  width: 40px;
  height: 24px;
  margin-left: 6px;
  background: none;
}

.rule__switch::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: var(--line-strong);
}

.rule__switch::after {
  content: "";
  position: absolute;
  top: 5px;
  left: 5px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--text);
  transition: transform 150ms ease;
}

.rule__switch[aria-checked="true"]::before {
  background: theme('colors.accent.strong');
}

.rule__switch[aria-checked="true"]::after {
  background: #fff;
  transform: translateX(16px);
}

@media (max-width: 1239px) {
  .rule {
    gap: 4px 9px;
  }

  .rule__controls button {
    width: 26px;
  }
}

@media (max-width: 767px) {
  .rule {
    grid-template-columns: 26px minmax(0, 1fr) auto;
    padding-right: 6px;
  }

  .rule__controls {
    grid-column: 2 / -1;
    gap: 4px;
    justify-content: flex-end;
    margin-top: -4px;
  }

  .rule__controls button {
    width: 44px;
    height: 44px;
  }

  .rule__controls .rule__switch,
  .rule__controls .rule__switch:hover:not(:disabled) {
    width: 46px;
    height: 44px;
  }

  .rule__switch::before {
    inset: 11px 3px;
  }

  .rule__switch::after {
    top: 15px;
    left: 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rule__switch::after {
    transition: none;
  }
}
</style>
