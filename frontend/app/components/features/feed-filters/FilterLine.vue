<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FilterField from '~/components/features/feed-filters/FilterField.vue'
import { SERVER_ADDRESS } from '~/data/feed-filters-demo'
import { toggleFilter, toQuery, type FeedFilter, type FilterKey, type TeamEvent } from '~/shared/lib/feed-filters/filters'

// The line over the feed, as in the app: search, fields, Reset, Copy link.
defineProps<{ events: TeamEvent[] }>()
const filters = defineModel<FeedFilter[]>('filters', { required: true })
const text = defineModel<string>('text', { required: true })

const FIELDS: { label: string, keys: FilterKey[], empty?: string }[] = [
  { label: 'Type', keys: ['type'], empty: 'any' },
  { label: 'Host', keys: ['host'], empty: 'any' },
  { label: 'Environment', keys: ['env'], empty: 'any' },
  { label: '+ Filter', keys: ['level', 'channel', 'user', 'release', 'tag'] },
]
const openField = ref('')
const line = ref<HTMLElement | null>(null)
const searchBox = ref<HTMLInputElement | null>(null)

const closeOutside = (event: PointerEvent) => {
  if (!line.value?.contains(event.target as Node)) openField.value = ''
}
onMounted(() => document.addEventListener('pointerdown', closeOutside))
onUnmounted(() => document.removeEventListener('pointerdown', closeOutside))

function reset() {
  filters.value = []
  text.value = ''
  openField.value = ''
  searchBox.value?.focus()
}

const { copied, copy } = useClipboardCopy(1500)
const copyLink = () => copy(`http://${SERVER_ADDRESS}/${filters.value.length ? `?${toQuery(filters.value)}` : ''}`)
</script>

<template>
  <div ref="line" class="filter-line">
    <label class="filter-line__search">
      <FeatureIcon name="search" /><span class="sr-only">Search events</span>
      <input ref="searchBox" v-model="text" placeholder="Search events" autocomplete="off" spellcheck="false">
    </label>
    <FilterField
      v-for="field in FIELDS"
      :key="field.label"
      v-bind="field"
      :open="openField === field.label"
      :events="events"
      :filters="filters"
      @update:open="open => openField = open ? field.label : openField === field.label ? '' : openField"
      @pick="filter => filters = toggleFilter(filters, filter)"
    />
    <div class="filter-line__end">
      <button v-if="filters.length || text" type="button" class="filter-line__button" @click="reset">Reset</button>
      <button type="button" class="filter-line__button" @click="copyLink">
        <FeatureIcon :name="copied ? 'check' : 'copy'" /><span aria-live="polite">{{ copied ? 'Copied' : 'Copy link' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.filter-line {
  --icon-size: 16px;

  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 10px 18px;
  border-bottom: 1px solid var(--a-line);
  background: var(--a-card);
}

.filter-line__search {
  display: flex;
  flex: 1 1 190px;
  gap: 8px;
  align-items: center;
  max-width: 300px;
  height: 36px;
  padding: 0 11px;
  border: 1px solid var(--a-control);
  border-radius: 6px;
  background: var(--a-bg);
  color: var(--a-muted);
}

.filter-line__search:focus-within {
  outline: 2px solid theme('colors.accent.DEFAULT');
}

.filter-line__search input {
  flex: 1;
  min-width: 0;
  outline: 0;
  background: none;
  font-size: 14px;
  color: #fff;
}

.filter-line__search input::placeholder {
  color: var(--a-muted);
}

.filter-line__end {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.filter-line__button {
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

.filter-line__button:hover {
  background: var(--a-hover);
  color: #fff;
}

@media (max-width: 767px) {
  .filter-line {
    padding: 10px 12px;
  }

  .filter-line__search {
    flex-basis: 100%;
    max-width: none;
    height: 44px;
  }

  .filter-line__search input {
    font-size: 16px;
  }

  .filter-line__end {
    margin-left: 0;
  }

  .filter-line__button {
    height: 44px;
  }
}
</style>
