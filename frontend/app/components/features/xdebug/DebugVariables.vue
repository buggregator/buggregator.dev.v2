<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { variableRows, type Variable } from './debugger'

// The variables of the chosen frame; arrays and objects open.
const props = defineProps<{
  variables: Variable[]
  open: ReadonlySet<string>
  changed: ReadonlySet<string>
  frameIndex: number
}>()
const emit = defineEmits<{ toggle: [string] }>()
const rows = computed(() => variableRows(props.variables, props.open))

function shown({ type, value, count, className }: Variable): { text: string, kind: 'string' | 'number' | 'type' } {
  if (type === 'string') return { text: `"${value ?? ''}"`, kind: 'string' }
  if (type === 'int') return { text: value ?? '', kind: 'number' }
  if (type === 'array') return { text: `array (${count ?? 0})`, kind: 'type' }
  if (type === 'object') return { text: `${className} {${count ?? 0}}`, kind: 'type' }
  return { text: value ?? type, kind: 'type' }
}
</script>

<template>
  <section class="variables">
    <h2 class="debug-side__title">Variables <span v-if="frameIndex">frame #{{ frameIndex }}</span></h2>
    <component
      :is="variable.children ? 'button' : 'div'"
      v-for="{ variable, depth, isOpen } in rows"
      :key="variable.fullName"
      class="variables__row"
      :type="variable.children ? 'button' : undefined"
      :aria-expanded="variable.children ? isOpen : undefined"
      :style="{ '--depth': depth }"
      v-on="variable.children ? { click: () => emit('toggle', variable.fullName) } : {}"
    >
      <span class="variables__twist"><FeatureIcon v-if="variable.children" name="chevron-right" :class="{ 'variables__twist--open': isOpen }" /></span>
      <b>{{ variable.name }}</b>
      <em v-if="changed.has(variable.fullName)">changed</em>
      <span class="variables__equals">=</span>
      <span class="variables__value" :class="`variables__value--${shown(variable).kind}`">{{ shown(variable).text }}</span>
      <span v-if="variable.type === 'int'" class="variables__value--type">int</span>
    </component>
  </section>
</template>

<style scoped>
.variables {
  min-height: 290px;
  border-bottom: 1px solid var(--xd-line);
}

.variables__row {
  display: flex;
  gap: 6px;
  align-items: baseline;
  width: 100%;
  padding: 2px 10px 2px calc(8px + var(--depth) * 16px);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 18px;
  text-align: left;
  white-space: nowrap;
  color: var(--text);
}

button.variables__row:hover {
  background: var(--xd-line);
}

.variables__row:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.variables__twist {
  --icon-size: 12px;

  display: flex;
  flex: none;
  align-self: center;
  width: 12px;
}

.variables__twist--open {
  transform: rotate(90deg);
}

.variables__row b {
  min-width: 60px;
  overflow: hidden;
  font-weight: 400;
  text-overflow: ellipsis;
  color: var(--text);
}

.variables__row em {
  padding: 0 5px;
  border-radius: 4px;
  background: var(--info-bg);
  font-family: "DM Sans", sans-serif;
  font-size: 10px;
  font-style: normal;
  font-weight: 600;
  line-height: 15px;
  color: var(--link);
}

.variables__equals { color: var(--text-3); }

.variables__value {
  overflow: hidden;
  text-overflow: ellipsis;
}

.variables__value--string { color: var(--ok); }
.variables__value--number { flex: none; color: var(--code-num); }

.variables__value--type {
  font-size: 11px;
  color: var(--xd-muted);
}

@media (max-width: 767px) {
  .variables {
    min-height: 0;
  }

  .variables__row {
    padding-top: 6px;
    padding-bottom: 6px;
  }

  button.variables__row {
    align-items: center;
    min-height: 44px;
  }
}
</style>
