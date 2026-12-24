<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { ACCESS_SIGNS, childPath, type DumpValue } from '~/shared/lib/dumps/tree'

// One value of a dump and, for an object or an array, what is inside. It
// draws itself for each child. The outermost value is always open.
const props = defineProps<{ value: DumpValue, open: ReadonlySet<string>, path?: string, name?: string }>()
const emit = defineEmits<{ toggle: [path: string] }>()

const isRoot = computed(() => !props.path)
const isOpen = computed(() => isRoot.value || props.open.has(props.path!))
const brackets = computed(() => (props.value.type === 'array' ? ['[', ']'] : ['{', '}']))
</script>

<template>
  <span v-if="value.type === 'string'">"<span class="dump-node__string">{{ value.text }}</span>"</span>
  <span v-else-if="!value.children" :class="`dump-node__${value.type}`">{{ value.text }}</span>
  <template v-else>
    <span class="dump-node__type">{{ value.text }}</span>{{ ` ${brackets[0]}` }}<span v-if="value.ref" class="dump-node__ref">{{ value.ref }}</span>
    <button
      v-if="!isRoot"
      type="button"
      class="dump-node__toggle"
      :aria-expanded="isOpen"
      :aria-label="`${name}, ${value.text}`"
      @click="emit('toggle', path!)"
    >
      <FeatureIcon name="chevron-right" />
    </button>
    <div class="dump-node__inside" :hidden="!isOpen">
      <div v-for="child in value.children" :key="child.name">
        {{ ACCESS_SIGNS[child.access] }}<span :class="`dump-node__${child.access}`">{{ child.name }}</span>{{ child.access === 'index' ? ' => ' : ': ' }}<DumpNode
          :value="child.value"
          :open="open"
          :path="childPath(path ?? '', child.name)"
          :name="child.name"
          @toggle="emit('toggle', $event)"
        />
      </div>
    </div>{{ brackets[1] }}
  </template>
</template>

<style scoped>
.dump-node__inside {
  padding-left: 2ch;
}

.dump-node__inside[hidden] {
  display: none;
}

.dump-node__type { color: #93c5fd; }
.dump-node__ref { color: #aab2bf; }
.dump-node__string { color: #86efac; }
.dump-node__number { color: #fcd34d; }
.dump-node__const,
.dump-node__index,
.dump-node__meta { color: #c4b5fd; }
.dump-node__public { color: #f3f4f6; }
.dump-node__protected { color: #fcd34d; }
.dump-node__private { color: #fda4af; }

.dump-node__toggle {
  --icon-size: 13px;

  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 20px;
  margin: 0 1px;
  border-radius: 4px;
  background: #2b3646;
  vertical-align: -5px;
  color: #d1d5db;
}

.dump-node__toggle:hover {
  background: #3b4a5f;
  color: #fff;
}

.dump-node__toggle:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.dump-node__toggle .feature-icon {
  transition: transform 120ms ease;
}

.dump-node__toggle[aria-expanded="true"] .feature-icon {
  transform: rotate(90deg);
}

@media (max-width: 767px) {
  .dump-node__toggle {
    position: relative;
    width: 26px;
    height: 44px;
    background: none;
    vertical-align: middle;
  }

  /* The row is 44 px high for a finger, the key looks as it did. */
  .dump-node__toggle::before {
    content: "";
    position: absolute;
    inset: 11px 0;
    border-radius: 4px;
    background: #2b3646;
  }

  .dump-node__toggle::after {
    content: "";
    position: absolute;
    inset: 0 -9px;
  }

  .dump-node__toggle .feature-icon {
    position: relative;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dump-node__toggle .feature-icon {
    transition: none;
  }
}
</style>
