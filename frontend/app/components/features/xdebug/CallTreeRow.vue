<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { callMemory, callName, callTime, type Call } from './calls'

// One recorded call: who it called, what it took and gave back.
defineProps<{ call: Call, depth: number, isOpen: boolean, isFound: boolean, hasDetails: boolean }>()
const emit = defineEmits<{ toggle: [], details: [] }>()
</script>

<template>
  <div class="call" :class="{ 'call--found': isFound }" :style="{ '--depth': depth }">
    <div class="call__name">
      <button v-if="call.calls" type="button" class="call__twist" :aria-expanded="isOpen" :aria-label="`Calls made by ${callName(call.name)}`" @click="emit('toggle')">
        <FeatureIcon name="chevron-right" :class="{ 'call__twist--open': isOpen }" />
      </button>
      <span v-else class="call__twist" />
      <b :class="{ 'call__name--php': !call.isUser }">{{ callName(call.name) }}</b>
      <span v-if="call.included" class="call__file">{{ call.included }}</span>
      <span v-if="call.calls" class="call__count">{{ call.calls.length }}</span>
      <button v-if="call.args || call.result" type="button" class="call__args" :aria-expanded="hasDetails" @click="emit('details')">
        args{{ call.args ? ` (${call.args.length})` : '' }}<span class="sr-only"> of {{ callName(call.name) }}</span>
      </button>
    </div>
    <span class="call__number"><span class="sr-only">Inclusive </span>{{ callTime(call.inclusiveUs) }}</span>
    <span class="call__number call__number--self"><span class="sr-only">Self </span>{{ callTime(call.selfUs) }}</span>
    <span class="call__number"><span class="sr-only">Memory </span>{{ callMemory(call.memory) }}</span>
    <dl v-if="hasDetails">
      <template v-for="(arg, i) in call.args" :key="i"><dt>${{ i + 1 }}</dt><dd>{{ arg }}</dd></template>
      <template v-if="call.result"><dt>return</dt><dd class="call__result">{{ call.result }}</dd></template>
    </dl>
  </div>
</template>

<style scoped>
.call {
  position: relative;
  display: grid;
  grid-template-columns: var(--call-columns);
  gap: 0 8px;
  align-items: center;
  padding: 0 16px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 26px;
}

.call:hover { background: var(--xd-panel); }
.call--found { background: var(--accent-soft); }

.call__name {
  display: flex;
  gap: 6px;
  align-items: center;
  min-width: 0;
  padding-left: calc(var(--depth) * 16px);
  white-space: nowrap;
}

.call__name b {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
}

.call__name .call__name--php {
  font-weight: 400;
  color: var(--xd-muted);
}

.call__twist {
  --icon-size: 14px;

  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 24px;
  border-radius: 4px;
}

.call__twist--open { transform: rotate(90deg); }
button.call__twist:hover { background: var(--xd-line); }

.call button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.call__file { color: var(--xd-muted); }

.call__count {
  padding: 0 5px;
  border-radius: 4px;
  background: var(--xd-panel);
  font-size: 11px;
  line-height: 16px;
  color: var(--text-2);
}

.call__args {
  flex: none;
  height: 24px;
  padding: 0 4px;
  font-size: 11.5px;
  color: theme('colors.accent.hover');
}

.call__args:hover { text-decoration: underline; }

.call__number {
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
  color: var(--text-2);
}

.call__number--self { color: var(--text); }

.call dl {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  grid-column: 1 / -1;
  gap: 2px 12px;
  margin: 2px 0 8px calc(var(--depth) * 16px + 28px);
  padding: 8px 12px;
  border-radius: 7px;
  background: var(--xd-panel);
  line-height: 1.55;
}

.call dt { color: var(--xd-muted); }

.call dd {
  margin: 0;
  overflow-wrap: anywhere;
  color: var(--text-2);
}

.call .call__result {
  font-weight: 500;
  color: var(--accent-text);
}

@media (max-width: 767px) {
  .call {
    grid-template-columns: repeat(3, auto);
    gap: 0 14px;
    justify-content: start;
    padding: 4px 12px;
  }

  .call__name {
    grid-column: 1 / -1;
    min-height: 44px;
  }

  .call__number {
    line-height: 18px;
  }

  .call__name + .call__number {
    padding-left: 28px;
  }

  .call__twist {
    width: 44px;
    height: 44px;
    margin-left: -12px;
  }

  .call__args {
    height: 44px;
    padding: 0 8px;
  }

  .call dl {
    margin-left: 12px;
  }
}
</style>
