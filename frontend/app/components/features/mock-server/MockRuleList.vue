<script setup lang="ts">
import MockRuleRow from '~/components/features/mock-server/MockRuleRow.vue'
import StatusCode from '~/components/features/page/StatusCode.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { MockRule } from '~/shared/lib/mock/match'

// The rules in their order, with the line of the call down to the one that
// answers. `hit` is -1 when none does: then the last row catches the call.
const props = defineProps<{ rules: MockRule[], hit: number, outcomes: string[] }>()
const emit = defineEmits<{ move: [index: number, by: -1 | 1], switch: [index: number] }>()

const rows = new Map<string, InstanceType<typeof MockRuleRow>>()
function setRow(name: string, row: unknown) {
  if (row) rows.set(name, row as InstanceType<typeof MockRuleRow>)
  else rows.delete(name)
}

const stateOf = (index: number) => {
  if (index === props.hit) return 'hit'
  return props.hit >= 0 && index > props.hit ? 'later' : 'passed'
}

// A moved row loses the focus in the browser: give it back to the same rule.
async function move(index: number, by: -1 | 1) {
  const { name } = props.rules[index]!
  emit('move', index, by)
  await nextTick()
  rows.get(name)?.focusArrow(by)
}
</script>

<template>
  <ol class="rule-list">
    <MockRuleRow
      v-for="(rule, i) in rules"
      :key="rule.name"
      :ref="row => setRow(rule.name, row)"
      :rule="rule"
      :number="i + 1"
      :state="stateOf(i)"
      :outcome="outcomes[i]!"
      :is-last="i === rules.length - 1"
      @move="by => move(i, by)"
      @switch="emit('switch', i)"
    />
    <li class="rule-list__none" :class="{ 'rule-list__none--hit': hit < 0 }">
      <span class="rule-list__mark"><FeatureIcon v-if="hit < 0" name="times" /></span>
      <span>No rule left: 404, and the call is kept all the same</span>
      <StatusCode class="rule-list__status" :status="404" />
    </li>
  </ol>
</template>

<style scoped>
.rule-list {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

.rule-list__none {
  position: relative;
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  min-height: 46px;
  padding: 9px 10px 9px 0;
  border: 1px solid transparent;
  border-radius: 10px;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 20px;
  color: var(--text-3);
}

.rule-list__none::before {
  content: "";
  position: absolute;
  top: -1px;
  bottom: 50%;
  left: 12px;
  border-left: 2px dashed var(--line);
}

.rule-list__mark {
  --icon-size: 14px;

  position: relative;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 2px solid var(--line-strong);
  border-radius: 50%;
  background: var(--surface-2);
}

.rule-list__status {
  align-self: center;
  font-size: 13px;
  line-height: 22px;
}

.rule-list__none--hit {
  border-color: theme('colors.warn.DEFAULT');
  background: var(--warn-bg);
  color: var(--text);
}

.rule-list__none--hit::before {
  border-left: 2px solid theme('colors.accent.DEFAULT');
}

.rule-list__none--hit .rule-list__mark {
  border-color: theme('colors.warn.DEFAULT');
  background: theme('colors.warn.DEFAULT');
  color: var(--code-bg);
}

.rule-list__mark :deep(svg) {
  stroke-width: 3;
}

@media (max-width: 767px) {
  .rule-list__none {
    gap: 9px;
    padding-right: 6px;
  }
}
</style>
