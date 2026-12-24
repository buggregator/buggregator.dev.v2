<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import { copyableCode, type CodeLang } from '~/shared/lib/code/code-pieces'

// A code box of a feature page; several samples are tabs (←/→, Home, End).
// All samples are in the server's HTML. A tab without `code` takes its
// panel from the slot of the same name.
export type CodeTab = { id: string, label: string, code?: string, lang?: CodeLang }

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
      <button v-if="code" type="button" class="code-tabs__copy" :aria-label="copied ? 'Copied' : 'Copy the code'" @click="copyCode">
        <FeatureIcon :name="copied ? 'check' : 'copy'" />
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
      <CodeSample v-if="tab.code" :code="tab.code" :lang="tab.lang ?? 'sh'" :is-wrapped="isWrapped" />
      <slot v-else :name="tab.id" />
    </div>
  </div>
</template>

<style scoped>
.code-tabs {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.code-tabs__bar {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid theme('colors.code.border');
}

.code-tabs__list {
  display: flex;
  min-width: 0;
  padding: 0 6px;
  overflow-x: auto;
  scrollbar-width: none;
}

.code-tabs__tab {
  min-height: 44px;
  padding: 0 12px;
  border-bottom: 2px solid transparent;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.code.comment');
}

.code-tabs__tab:hover {
  color: #fff;
}

.code-tabs__tab[aria-selected="true"] {
  border-color: theme('colors.accent.DEFAULT');
  color: #fff;
}

.code-tabs__tab:focus-visible,
.code-tabs__copy:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.code-tabs__title {
  display: flex;
  flex: 1;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  padding-left: 18px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
}

.code-tabs__title span {
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: theme('colors.code.comment');
}

.code-tabs__copy {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  color: theme('colors.code.comment');
}

.code-tabs__copy:hover {
  color: #fff;
}

/* One sample has no bar: its button lies over the corner of the box. */
.code-tabs--single .code-tabs__bar {
  position: absolute;
  top: 2px;
  right: 2px;
  border: 0;
  background: theme('colors.code.bg');
}
</style>
