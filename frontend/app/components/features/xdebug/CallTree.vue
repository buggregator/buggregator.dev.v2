<script setup lang="ts">
import CallTreeRow from './CallTreeRow.vue'
import { callRows, findCalls, pathTo, type RecordedRequest } from './calls'

// A recorded request as the app shows it: open a call, read its arguments,
// find a function. Opens on Cart->total, the call with the wrong sum.
const props = defineProps<{ request: RecordedRequest }>()

const CART_TOTAL = 'App\\Cart->total'
const path = pathTo(props.request.calls, CART_TOTAL)
const openCalls = ref(new Set(path))
const openDetails = ref(new Set(path.slice(-1)))
const query = ref('')
const found = computed(() => findCalls(props.request.calls, query.value).found)
const rows = computed(() => callRows(props.request.calls, openCalls.value))
const foundText = computed(() => {
  if (!query.value.trim()) return ''
  return found.value.length === 1 ? '1 call' : `${found.value.length} calls`
})

const box = ref<HTMLElement | null>(null)

/** Scrolls the tree, never the page, until the call is `gap` px under its top. */
function scrollToCall(id: number | undefined, gap: number) {
  const row = box.value?.querySelector<HTMLElement>(`[data-call="${id}"]`)
  if (row) box.value!.scrollTop = row.offsetTop - gap
}

function toggle(set: Set<number>, id: number) {
  if (!set.delete(id)) set.add(id)
}

async function search() {
  for (const id of findCalls(props.request.calls, query.value).callers) openCalls.value.add(id)
  await nextTick()
  scrollToCall(found.value[0], box.value!.clientHeight / 3)
}

onMounted(() => scrollToCall(path.at(-1), 90))
</script>

<template>
  <div class="call-tree">
    <div class="call-tree__head">
      <h3>POST /checkout</h3>
      <dl>
        <div><dt>Duration</dt><dd>{{ request.duration }}</dd></div>
        <div><dt>Calls</dt><dd>{{ request.count }}</dd></div>
        <div><dt>Peak memory</dt><dd>{{ request.peakMemory }}</dd></div>
      </dl>
    </div>
    <div class="call-tree__search">
      <label for="call-search">Find a function or file</label>
      <input id="call-search" v-model="query" type="search" autocomplete="off" spellcheck="false" @input="search">
      <span role="status">{{ foundText }}</span>
    </div>
    <div class="call-tree__columns" aria-hidden="true"><span>Call</span><span>Incl</span><span>Self</span><span>Memory</span></div>
    <div ref="box" class="call-tree__rows" role="region" aria-label="Recorded calls" tabindex="0">
      <CallTreeRow
        v-for="row in rows"
        :key="row.call.id"
        v-bind="row"
        :data-call="row.call.id"
        :is-found="found.includes(row.call.id)"
        :has-details="openDetails.has(row.call.id)"
        @toggle="toggle(openCalls, row.call.id)"
        @details="toggle(openDetails, row.call.id)"
      />
    </div>
  </div>
</template>

<style scoped>
.call-tree {
  --call-columns: minmax(0, 1fr) 68px 68px 76px;

  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--xd-line);
  border-radius: 12px;
  background: #111827;
}

.call-tree__head {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--xd-line);
  background: var(--xd-panel);
}

.call-tree__head h3 {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

.call-tree__head dl {
  display: flex;
  gap: 18px;
  margin: 0;
  font-size: 13px;
}

.call-tree__head dl div {
  display: flex;
  gap: 6px;
}

.call-tree__head dt { color: var(--xd-muted); }

.call-tree__head dd {
  margin: 0;
  font-weight: 600;
}

.call-tree__search {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  padding: 12px 16px;
  font-size: 13px;
  color: #c3cad5;
}

.call-tree__search input {
  flex: 1;
  min-width: 150px;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #6b7280;
  border-radius: 7px;
  background: var(--xd-code);
  font-family: "JetBrains Mono", monospace;
  color: #fff;
}

.call-tree__search span {
  min-width: 48px;
}

.call-tree__search input:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 1px;
}

.call-tree__rows:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.call-tree__columns {
  display: grid;
  grid-template-columns: var(--call-columns);
  gap: 0 8px;
  padding: 0 16px 6px;
  border-bottom: 1px solid var(--xd-line);
  font-size: 12px;
  color: var(--xd-muted);
}

.call-tree__columns span + span {
  text-align: right;
}

.call-tree__rows {
  position: relative;
  height: 420px;
  padding: 6px 0;
  overflow: auto;
}

@media (max-width: 767px) {
  .call-tree__columns {
    display: none;
  }

  .call-tree__search input {
    flex-basis: 100%;
    min-height: 44px;
    font-size: 16px;
  }
}
</style>
