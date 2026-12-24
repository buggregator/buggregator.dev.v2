<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import PhpLine from './PhpLine.vue'
import { place, type Breakpoints, type Frame, type SourceLine } from './debugger'

// The file of the chosen frame. The line numbers set breakpoints: one of them
// is in the Tab order, ↑ and ↓ go to the others.
const props = defineProps<{
  frame: Frame
  lines: SourceLine[]
  breakpoints: Breakpoints
  // A caller, not the paused function itself.
  isCaller: boolean
  moves: number
  // Sets or removes a breakpoint, returns the line it ended up on.
  toggle: (line: number) => number
}>()

const box = ref<HTMLElement | null>(null)
const focusLine = ref(props.frame.line)
const rows = computed(() => props.lines.map((line, i) => {
  const isPaused = i + 1 === props.frame.line
  return { ...line, no: i + 1, isPaused, hasBreakpoint: props.breakpoints.has(place(props.frame.file, i + 1)) }
}))

const lineButton = (no: number) => box.value?.querySelector<HTMLElement>(`[data-line="${no}"]`)

function showPausedLine() {
  const row = lineButton(props.frame.line)?.parentElement
  // Only the box scrolls, never the page.
  if (row) box.value!.scrollTop = Math.max(0, row.offsetTop - box.value!.clientHeight / 2.4)
}

function press(no: number) {
  focusLine.value = props.toggle(no)
  lineButton(focusLine.value)?.focus({ preventScroll: true })
}

function moveFocus(step: number) {
  const no = Math.min(props.lines.length, Math.max(1, focusLine.value + step))
  focusLine.value = no
  lineButton(no)?.focus()
}

onMounted(showPausedLine)
watch(() => [props.frame, props.moves], () => {
  focusLine.value = props.frame.line
  showPausedLine()
}, { flush: 'post' })
</script>

<template>
  <div ref="box" class="source" role="region" aria-label="Source" tabindex="0">
    <div
      v-for="row in rows"
      :key="row.no"
      class="source__line"
      :class="{ 'source__line--paused': row.isPaused, 'source__line--caller': row.isPaused && isCaller }"
      :aria-current="row.isPaused ? 'step' : undefined"
    >
      <button
        type="button"
        :data-line="row.no"
        :tabindex="row.no === focusLine ? 0 : -1"
        :aria-label="`Line ${row.no}, breakpoint`"
        :aria-pressed="row.hasBreakpoint"
        @click="press(row.no)"
        @keydown.down.prevent="moveFocus(1)"
        @keydown.up.prevent="moveFocus(-1)"
      >
        <i :class="{ 'source__dot--on': row.hasBreakpoint }" /><FeatureIcon v-if="row.isPaused" name="chevron-right" /><span>{{ row.no }}</span>
      </button>
      <PhpLine :text="row.text" />
    </div>
  </div>
</template>

<style scoped>
.source {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 4px 0;
  overflow: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 20px;
  color: #e5e7eb;
}

.source:focus-visible,
.source button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.source__line {
  --line-ground: var(--xd-code);

  display: flex;
  min-width: max-content;
  background: var(--line-ground);
}

.source__line:hover { --line-ground: #151d2d; }
.source__line--paused,
.source__line--paused:hover { --line-ground: var(--xd-paused); }
.source__line--caller,
.source__line--caller:hover { --line-ground: #1e1d1c; }

.source button {
  --icon-size: 14px;

  position: sticky;
  left: 0;
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
  justify-content: flex-end;
  width: 64px;
  height: 20px;
  padding-right: 12px;
  background: var(--line-ground);
  font-size: 12px;
  color: var(--xd-muted);
}

.source__line--paused button {
  font-weight: 600;
  color: #fff;
}

.source button .feature-icon {
  color: theme('colors.warn.DEFAULT');
}

.source button span:last-child {
  min-width: 18px;
  text-align: right;
}

.source button i {
  flex: none;
  width: 11px;
  height: 11px;
  border-radius: 50%;
}

.source button:hover i,
.source button:focus-visible i {
  box-shadow: inset 0 0 0 1.5px #f43f5e;
}

.source button i.source__dot--on {
  background: #f43f5e;
}

.source .php-line {
  padding: 0 16px 0 4px;
}

@media (max-width: 767px) {
  .source {
    flex: none;
    height: 312px;
  }

  .source__line,
  .source button {
    height: 44px;
    line-height: 44px;
  }

  .source button {
    width: 58px;
    padding-right: 6px;
  }
}
</style>
