<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import PhpLine from './PhpLine.vue'
import type { SourceLine } from './debugger'

// Paused between the payment and its receipt: both ways out were run on a real
// session. `lines`: CheckoutController.php.
const props = defineProps<{ lines: SourceLine[] }>()

const PAUSED = 21
const CODE = { from: 17, to: 23 }
const WAYS = [{ value: 'release', label: 'Release' }, { value: 'stop', label: 'Stop' }] as const
const way = ref<'release' | 'stop'>('release')
const isStopped = computed(() => way.value === 'stop')

const rows = computed(() => props.lines.slice(CODE.from - 1, CODE.to).map((line, i) => {
  // All of them stand at one level: without the indent they fit a phone.
  const text = line.text.trim()
  const no = CODE.from + i
  return { no, text, isPaused: no === PAUSED, isLost: isStopped.value && no >= PAUSED && Boolean(text), fate: text ? fate(no) : '' }
}))

function fate(no: number) {
  if (no < PAUSED) return 'has run'
  if (no === PAUSED) return isStopped.value ? 'paused here, never runs' : 'paused here, then runs'
  return isStopped.value ? 'never runs' : 'runs'
}

const results = computed(() => [
  { name: 'Card', text: '116.50 charged', isDone: true },
  { name: 'Receipt mail', text: isStopped.value ? 'never sent' : 'sent', isDone: !isStopped.value },
  { name: 'Answer to the browser', text: isStopped.value ? 'empty' : '{"order":"NW-20418", …}', isDone: !isStopped.value },
])
</script>

<template>
  <div class="ways">
    <div class="ways__code">
      <div class="ways__bar">
        <span class="ways__file">CheckoutController.php</span>
        <SegmentedButtons v-model="way" :options="WAYS" label="How to end the pause" />
      </div>
      <div v-for="row in rows" :key="row.no" class="ways__line" :class="{ 'ways__line--paused': row.isPaused, 'ways__line--lost': row.isLost }">
        <i>{{ row.no }}</i><PhpLine :text="row.text" /><em v-if="row.fate">{{ row.fate }}</em>
      </div>
    </div>
    <dl class="ways__results" aria-live="polite">
      <div v-for="result in results" :key="result.name">
        <dt>{{ result.name }}</dt>
        <dd :class="{ 'ways__result--lost': !result.isDone }"><FeatureIcon :name="result.isDone ? 'check' : 'alert'" />{{ result.text }}</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.ways {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 20px;
}

.ways__code {
  padding-bottom: 10px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--xd-code);
}

.ways__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.ways__file {
  padding: 2px 7px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: theme('colors.code.text');
}

.ways__line {
  display: flex;
  gap: 14px;
  align-items: center;
  min-height: 30px;
  padding: 0 16px;
  font-size: 13px;
  line-height: 30px;
  color: var(--text);
}

.ways__line--paused {
  background: var(--xd-paused);
}

.ways__line i {
  flex: none;
  width: 20px;
  font-family: "JetBrains Mono", monospace;
  font-style: normal;
  text-align: right;
  color: var(--xd-muted);
}

.ways__line .php-line {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ways__line em {
  font-style: normal;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text-2);
}

.ways__line--lost .php-line {
  text-decoration: line-through;
  opacity: 0.62;
}

.ways__line--lost em {
  color: theme('colors.err.DEFAULT');
}

.ways__results {
  display: grid;
  gap: 12px;
  margin: 0;
}

.ways__results > div {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 16px 20px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.ways__results dt {
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.ways__results dd {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  margin: 2px 0 0;
  font-size: 18px;
  font-weight: 600;
  color: theme('colors.ok.DEFAULT');
}

.ways__results .ways__result--lost {
  color: theme('colors.err.DEFAULT');
}

@media (max-width: 899px) {
  .ways {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .ways__line {
    flex-wrap: wrap;
    gap: 0 10px;
    padding: 4px 12px;
    font-size: 12px;
    line-height: 22px;
  }

  .ways__line em {
    width: 100%;
    padding-left: 30px;
    font-size: 13px;
    line-height: 20px;
  }
}
</style>
