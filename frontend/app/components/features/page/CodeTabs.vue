<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import { copyableCode, type CodeLang } from '~/shared/lib/code/code-pieces'

// A code box of a feature page; several samples are tabs (←/→, Home, End).
// All samples are in the server's HTML. A tab without `code` takes its
// panel from the slot of the same name. `hit`: the line the sample is for, by
// a few words of it.
export type CodeTab = { id: string, label: string, code?: string, lang?: CodeLang, hit?: string }
// The words of the copy button, for a page in another language.
export type CopyWords = { copy: string, copied: string }

const props = defineProps<{
  tabs: CodeTab[]
  // Accessible name of the tab list.
  label: string
  // Set on install commands: where the copy happened, for the analytics.
  ctaLocation?: string
  // A name for the box of one sample (its file), and a few words beside it.
  title?: string
  note?: string
  // Long lines break instead of scrolling.
  isWrapped?: boolean
  copyWords?: CopyWords
}>()

// `pick`: the tab now shown, for a page that has something beside it.
const emit = defineEmits<{ pick: [id: string] }>()

const active = ref(props.tabs[0]!.id)
watch(active, id => emit('pick', id))
const { setTabRef, tabindex, onKeydown } = useRovingTabs(props.tabs.map(t => t.id), active)
// For a page that opens the sample of what the visitor has just switched on.
defineExpose({ open: (id: string) => { active.value = id } })
const uid = useId()
const isTabbed = computed(() => props.tabs.length > 1)
const code = computed(() => props.tabs.find(t => t.id === active.value)?.code)

const { copied, copy } = useClipboardCopy()
const { trackEvent } = useGtag()

async function copyCode() {
  if (await copy(copyableCode(code.value ?? '')) && props.ctaLocation) {
    trackEvent('copy_install_command', { cta_location: props.ctaLocation, install_method: active.value })
  }
}
</script>

<template>
  <div class="code-tabs" :class="{ 'code-tabs--single': !isTabbed && !title }">
    <div class="code-tabs__bar">
      <div v-if="isTabbed" class="code-tabs__list" role="tablist" :aria-label="label" @keydown="onKeydown">
        <button
          v-for="tab in tabs"
          :id="`${uid}-tab-${tab.id}`"
          :key="tab.id"
          :ref="el => setTabRef(tab.id, el)"
          type="button"
          role="tab"
          class="code-tabs__tab"
          :aria-selected="active === tab.id"
          :aria-controls="`${uid}-panel-${tab.id}`"
          :tabindex="tabindex(tab.id)"
          @click="active = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <p v-else-if="title" class="code-tabs__title">{{ title }}<span v-if="note">{{ note }}</span></p>
      <button v-if="code" type="button" class="code-tabs__copy" :aria-label="copied ? copyWords?.copied ?? 'Copied' : copyWords?.copy ?? 'Copy the code'" @click="copyCode">
        <FeatureIcon :name="copied ? 'check' : 'copy'" /><span aria-hidden="true">{{ copied ? copyWords?.copied ?? 'Copied!' : copyWords?.copy ?? 'Copy' }}</span>
      </button>
    </div>
    <div
      v-for="tab in tabs"
      v-show="active === tab.id"
      :id="`${uid}-panel-${tab.id}`"
      :key="tab.id"
      :role="isTabbed ? 'tabpanel' : undefined"
      :aria-labelledby="isTabbed ? `${uid}-tab-${tab.id}` : undefined"
    >
      <CodeSample v-if="tab.code" :code="tab.code" :lang="tab.lang ?? 'sh'" :hit="tab.hit" :is-wrapped="isWrapped" />
      <slot v-else :name="tab.id" />
    </div>
  </div>
</template>

<style scoped>
.code-tabs {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border-radius: 12px;
  background: var(--code-bg);
  box-shadow: inset 0 0 0 1px var(--line);
}

.code-tabs__bar {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 8px 8px 8px 10px;
  border-bottom: 1px solid var(--line);
}

/* The tabs look like the other short choices (SegmentedButtons). */
.code-tabs__list {
  display: flex;
  gap: 2px;
  min-width: 0;
  padding: 3px;
  overflow-x: auto;
  border-radius: 9px;
  scrollbar-width: none;
  background: var(--bg-soft);
  box-shadow: inset 0 0 0 1px var(--line);
}

.code-tabs__tab {
  flex: none;
  min-height: 32px;
  padding: 0 14px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text-2);
}

.code-tabs__tab:hover {
  color: var(--text);
}

.code-tabs__tab[aria-selected="true"] {
  color: var(--text);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line-strong);
}

.code-tabs__tab:focus-visible,
.code-tabs__copy:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.code-tabs__title {
  display: flex;
  flex: 1;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  padding-left: 8px;
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--text-3);
}

.code-tabs__title span {
  font-family: var(--font-ui);
}

.code-tabs__copy {
  display: inline-flex;
  flex: none;
  gap: 7px;
  align-items: center;
  min-height: 36px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-2);
}

.code-tabs__copy:hover {
  color: var(--text);
  background: var(--surface-2);
}

/* One sample has no bar: its button has a column of its own beside the code. */
.code-tabs--single {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
}

.code-tabs--single > * {
  grid-area: 1 / 1;
  min-width: 0;
}

.code-tabs--single .code-tabs__bar {
  grid-column: 2;
  align-self: start;
  min-height: 0;
  padding: 8px;
  border: 0;
}

@media (max-width: 767px) {
  .code-tabs__tab,
  .code-tabs__copy {
    min-height: 44px;
  }

  /* Beside tabs there is room for the sign only. */
  .code-tabs__list + .code-tabs__copy > span:last-child,
  .code-tabs--single .code-tabs__copy > span:last-child {
    display: none;
  }

  .code-tabs__copy {
    min-width: 44px;
    justify-content: center;
  }
}
</style>
