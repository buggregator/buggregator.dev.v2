<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import PathResult from '~/components/features/webhooks/PathResult.vue'
import { EVENT_CHOICES, eventOf, SENT_BODIES } from '~/data/webhooks-demo'
import { chatLine, jsonRows } from '~/shared/lib/webhooks/json-rows'

// The body of a call: a click on a value gives its path for n8n and for a script.
const type = ref(EVENT_CHOICES[0]!.value)
const path = ref(eventOf(type.value).startPath)
const list = ref<HTMLElement | null>(null)

const body = computed(() => SENT_BODIES[type.value])
const rows = computed(() => jsonRows(body.value))
const picked = computed(() => rows.value.find(row => row.path === path.value))
const message = computed(() => chatLine(body.value.project, picked.value?.path === undefined ? '' : picked.value.value))
const n8nPath = computed(() => `{{ $json.body.${path.value} }}`)

const isString = (value: string) => value.startsWith('"')

watch(type, (next) => {
  path.value = eventOf(next).startPath
  if (list.value) list.value.scrollTop = 0
})

const NOTE = 'Without an exception the text is in `payload.message`, in `payload.message.formatted` when it has parameters, or in `payload.logentry` (Python logging). In n8n, headers arrive in lower case: `$json.headers[\'x-webhook-secret\']`.'
</script>

<template>
  <div class="picker">
    <div class="picker__body">
      <div class="picker__bar">
        <SegmentedButtons v-model="type" :options="EVENT_CHOICES" label="Body of the call" />
        <span>POST, application/json</span>
      </div>
      <ol ref="list" class="picker__json" aria-label="JSON body">
        <li v-for="(row, i) in rows" :key="`${type}-${i}`" :style="{ '--depth': row.depth }">
          <template v-if="row.path === undefined"><template v-if="row.key !== undefined">"{{ row.key }}": </template>{{ row.text }}{{ row.comma }}</template>
          <button v-else type="button" :aria-pressed="row.path === path" @click="path = row.path"><template v-if="row.key !== undefined"><b>"{{ row.key }}"</b>: </template><span :class="{ 'picker__plain': !isString(row.text) }">{{ row.text }}</span></button>
        </li>
      </ol>
    </div>

    <div class="picker__result">
      <PathResult title="In an n8n node" :code="n8nPath" />
      <PathResult title="In your script" :code="`event.${path}`" />
      <div>
        <h3 class="picker__title">The message, with the project in front</h3>
        <div class="picker__message" aria-live="polite">
          <span><FeatureIcon name="webhook" /></span>
          <p><b>Buggregator</b><br>{{ message }}</p>
        </div>
      </div>
      <p class="picker__note"><CodeWords :text="NOTE" /></p>
    </div>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  gap: 20px;
  align-items: start;
}

.picker__body {
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 14px;
  background: theme('colors.code.bg');
}

.picker__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-bottom: 1px solid theme('colors.code.border');
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.picker__json {
  height: 480px;
  margin: 0;
  padding: 12px 0;
  overflow: auto;
  list-style: none;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.5;
}

.picker__json li {
  padding: 2px 16px 2px calc(20px + var(--depth) * 18px);
  white-space: pre-wrap;
  color: theme('colors.code.comment');
}

.picker__json button {
  display: block;
  max-width: 100%;
  min-height: 24px;
  margin: -1px -7px;
  padding: 3px 7px;
  border-radius: 6px;
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.string');
}

.picker__json b {
  font-weight: 400;
  color: theme('colors.code.keyword');
}

.picker__plain {
  color: theme('colors.code.number');
}

.picker__json button:hover {
  background: var(--surface-2);
}

.picker__json button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.picker__json button[aria-pressed="true"] {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.picker__result {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.picker__title {
  display: flex;
  align-items: center;
  min-height: 32px;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.picker__message {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 9px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #f6f4ef;
  font-size: 14px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  color: #1d2321;
}

.picker__message > span {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: theme('colors.accent.strong-press');
  color: var(--text);
}

.picker__note {
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .picker {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .picker__json {
    height: 400px;
    font-size: 12px;
  }

  .picker__json li {
    padding: 0 8px 0 calc(16px + var(--depth) * 10px);
  }

  .picker__json button {
    min-height: 44px;
  }
}
</style>
