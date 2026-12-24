<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import LogLevel from './LogLevel.vue'
import { printed, TERMINALS, type TerminalLine } from './terminals'

// Seven lines about one payment: in the terminals of three services, or by
// time in one stream. The lines move from one place to the other.
defineProps<{ lines: TerminalLine[] }>()

const VIEWS = [{ value: false, label: 'Three terminals' }, { value: true, label: 'One stream' }]
const isOne = ref(false)
const root = ref<HTMLElement | null>(null)

const places = () => new Map([...root.value?.querySelectorAll<HTMLElement>('[data-line]') ?? []].map(el => [el.dataset.line!, el] as const))

async function show(value: boolean) {
  if (value === isOne.value) return
  const before = new Map([...places()].map(([id, el]) => [id, el.getBoundingClientRect()]))
  isOne.value = value
  await nextTick()
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (const [i, [id, el]] of [...places()].entries()) {
    const from = before.get(id)
    const to = el.getBoundingClientRect()
    if (!from) continue
    el.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }],
      { duration: 520, delay: i * 35, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' },
    )
  }
}
</script>

<template>
  <div>
    <div class="terminals__head">
      <p aria-live="polite">{{ isOne ? 'By time, whatever wrote them. The last line is the one nobody was waiting for.' : 'Three formats and two time zones. Which came first, the mail or the capture?' }}</p>
      <SegmentedButtons class="terminals__switch" :model-value="isOne" :options="VIEWS" label="View" @update:model-value="show" />
    </div>
    <div ref="root" class="terminals" :class="{ 'terminals--one': isOne }">
      <div v-if="isOne" class="terminal terminal--stream">
        <h3><FeatureIcon name="logs" />Logs, order NW-20418</h3>
        <ol>
          <li v-for="line in lines" :key="line.id" :data-line="line.id" :class="{ 'terminal__last': line.isLast }">
            <span class="terminal__quiet">{{ line.at }}</span>
            <LogLevel :level="line.level" />
            <span class="terminal__quiet">{{ line.terminal }}</span>
            <span>{{ line.body }}</span>
          </li>
        </ol>
      </div>
      <template v-else>
        <div v-for="name in TERMINALS" :key="name" class="terminal">
          <h3><i /><i /><i />{{ name }}</h3>
          <ol>
            <li v-for="line in lines.filter(l => l.terminal === name)" :key="line.id" :data-line="line.id">{{ printed(line) }}</li>
          </ol>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.terminals__head {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.terminals__head p {
  font-size: 16px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.terminals {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  min-height: 272px;
}

.terminals--one {
  grid-template-columns: minmax(0, 1fr);
}

.terminal {
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.terminal h3 {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  padding: 9px 14px;
  border-bottom: 1px solid theme('colors.code.border');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.6;
  color: theme('colors.code.comment');
}

.terminal h3 i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: theme('colors.landing-border-hover');
}

.terminal ol {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 12px 14px;
  list-style: none;
}

.terminal li {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.terminal--stream {
  border-color: var(--line);
  background: var(--bg);
}

.terminal--stream ol {
  gap: 0;
  align-content: start;
  padding: 4px 0;
}

.terminal--stream li {
  display: grid;
  grid-template-columns: 112px 54px 78px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
  min-height: 33px;
  padding: 0 18px;
  border-top: 1px solid var(--surface-2);
  color: var(--code-text);
}

.terminal--stream li:first-child {
  border-top: 0;
}

.terminal--stream .terminal__last {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.terminal__quiet {
  color: var(--text-3);
}

@media (max-width: 899px) {
  .terminals {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 639px) {
  .terminals__switch {
    width: 100%;
  }

  .terminals__switch :deep(button) {
    flex: 1;
  }

  .terminal--stream li {
    grid-template-columns: auto auto minmax(0, 1fr);
    gap: 1px 9px;
    padding: 7px 12px;
  }

  .terminal--stream li > :last-child {
    grid-column: 1 / -1;
  }
}
</style>
