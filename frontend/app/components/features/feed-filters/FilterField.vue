<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEED_ICONS } from '~/components/features/feed-filters/icons'
import { FILTER_LABELS, valueLabel } from '~/data/feed-filters-demo'
import { valueCounts, type FeedFilter, type FilterKey, type TeamEvent } from '~/shared/lib/feed-filters/filters'

// One field of the filter line and its list of values with counts.
const props = defineProps<{
  label: string
  keys: FilterKey[]
  // Said when nothing is picked.
  empty?: string
  events: TeamEvent[]
  filters: FeedFilter[]
}>()
const emit = defineEmits<{ pick: [filter: FeedFilter] }>()
const isOpen = defineModel<boolean>('open', { required: true })

const root = ref<HTMLElement | null>(null)
const button = ref<HTMLButtonElement | null>(null)
const picked = computed(() => props.filters.filter(f => props.keys.includes(f.key)))
const groups = computed(() => (isOpen.value ? props.keys.map(key => ({ key, values: valueCounts(props.events, props.filters, key) })) : []))
const pickedAs = (key: FilterKey, value: string) => picked.value.find(f => f.key === key && f.value === value)

const valueButtons = () => [...root.value!.querySelectorAll<HTMLButtonElement>('[data-value]')]

async function toggle() {
  isOpen.value = !isOpen.value
  await nextTick()
  if (isOpen.value) valueButtons()[0]?.focus()
}

function close() {
  isOpen.value = false
  button.value?.focus()
}

function move(event: KeyboardEvent, step: number) {
  const all = valueButtons()
  const row = (event.target as HTMLElement).closest('.filter-field__value')
  const at = all.findIndex(b => row?.contains(b))
  all[(at + step + all.length) % all.length]?.focus()
}

// Tab out of the list closes it.
function onFocusOut({ relatedTarget }: FocusEvent) {
  if (relatedTarget && !root.value?.contains(relatedTarget as Node)) isOpen.value = false
}
</script>

<template>
  <div ref="root" class="filter-field" :class="{ 'filter-field--on': picked.length }" @focusout="onFocusOut" @keydown.esc="isOpen && close()">
    <button ref="button" type="button" class="filter-field__button" :aria-expanded="isOpen" @click="toggle">
      {{ label }}
      <b v-if="picked.length"><template v-for="(filter, i) in picked" :key="`${filter.key}${filter.value}`">{{ i ? ', ' : '' }}<span v-if="filter.not" class="filter-field__not">not </span>{{ valueLabel(filter.key, filter.value) }}</template></b>
      <template v-else>{{ empty }}</template>
      <FeatureIcon :svg="FEED_ICONS.chevronDown" />
    </button>
    <div v-if="isOpen" class="filter-field__list" role="group" :aria-label="`Values of ${label}`" @keydown.down.prevent="move($event, 1)" @keydown.up.prevent="move($event, -1)">
      <template v-for="group in groups" :key="group.key">
        <h3>{{ FILTER_LABELS[group.key] }}</h3>
        <p v-if="!group.values.length">No values here</p>
        <div v-for="{ value, count } in group.values" :key="value" class="filter-field__value">
          <button type="button" data-value :aria-pressed="pickedAs(group.key, value)?.not === false" @click="emit('pick', { key: group.key, value, not: false })">
            <FeatureIcon v-if="pickedAs(group.key, value)?.not === false" name="check" />
            <span>{{ valueLabel(group.key, value) }}</span><small>{{ count }}<span class="sr-only"> events</span></small>
          </button>
          <!-- A type is picked, never hidden: as in the app. -->
          <button
            v-if="group.key !== 'type'"
            type="button"
            class="filter-field__hide"
            :aria-pressed="!!pickedAs(group.key, value)?.not"
            :aria-label="`not ${value}: hide these events`"
            @click="emit('pick', { key: group.key, value, not: true })"
          >
            not
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.filter-field {
  --icon-size: 15px;

  position: relative;
}

.filter-field__button {
  display: flex;
  gap: 7px;
  align-items: center;
  height: 36px;
  padding: 0 11px;
  border: 1px solid var(--a-control);
  border-radius: 6px;
  background: var(--a-bg);
  font-size: 14px;
  white-space: nowrap;
  color: var(--a-muted);
}

.filter-field__button:hover {
  background: var(--a-hover);
  color: var(--text);
}

.filter-field__button b {
  max-width: 170px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
  color: var(--text);
}

.filter-field--on .filter-field__button {
  border-color: var(--a-on-line);
  background: var(--a-on);
}

.filter-field__not {
  color: var(--a-not);
}

.filter-field__list {
  position: absolute;
  top: 42px;
  left: 0;
  z-index: 20;
  width: 290px;
  max-height: 330px;
  padding: 6px;
  overflow: auto;
  border: 1px solid var(--a-control);
  border-radius: 9px;
  background: var(--a-card);
  box-shadow: var(--shadow-window);
}

.filter-field__list h3,
.filter-field__list p {
  margin: 8px 8px 4px;
  font-size: 13px;
  font-weight: 600;
  color: var(--a-muted);
}

.filter-field__list p {
  font-weight: 400;
}

.filter-field__value {
  display: flex;
  border-radius: 6px;
}

.filter-field__value:hover {
  background: var(--a-hover);
}

.filter-field__value button {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
  min-height: 36px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 14px;
  text-align: left;
  color: var(--a-text);
}

.filter-field__value button:focus-visible {
  outline-offset: -3px;
}

.filter-field__value .feature-icon {
  color: theme('colors.accent.DEFAULT');
}

.filter-field__value button > span:not(.feature-icon) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filter-field__value small {
  margin-left: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: var(--a-muted);
}

.filter-field__value .filter-field__hide {
  flex: none;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 600;
  color: var(--a-not);
}

.filter-field__value .filter-field__hide:hover,
.filter-field__value .filter-field__hide[aria-pressed="true"] {
  background: var(--err-bg);
}

/* A narrower line wraps its fields: the list takes the line's width, whatever its button. */
@media (max-width: 1099px) {
  .filter-field {
    position: static;
  }

  .filter-field__list {
    top: auto;
    right: 12px;
    left: 12px;
    width: auto;
    margin-top: 6px;
  }
}

@media (max-width: 767px) {
  .filter-field__button {
    height: 44px;
  }

  .filter-field__value button {
    min-height: 44px;
  }
}
</style>
