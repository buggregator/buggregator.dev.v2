<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import type { Look } from './profile'
import { SLOW_CREATE } from './report-story'
import { IN_CODE } from './samples'

// One profile of the Sentry PHP SDK: every look at the running code is a
// square, filled when it found the slow function. A click shows its stack.
const props = defineProps<{ looks: Look[] }>()

const WAYS = [
  { name: 'XHProf', text: 'Counts every call. Time, CPU and memory. Slows the request down while it is on. PHP’s own functions are out by default; for plain PHP the documentation shows how to add them.' },
  { name: 'Sentry SDK with Excimer', text: 'Looks every 10 ms. Time only. A function faster than that may be missed.' },
]
const isHit = (look: Look) => look.stack.includes(SLOW_CREATE)
const hits = props.looks.filter(isHit).length
const chosen = ref(0)
const look = computed(() => props.looks[chosen.value]!)
</script>

<template>
  <div class="looks">
    <div class="looks__panel">
      <p class="looks__count"><b>{{ hits }} of {{ looks.length }}</b> looks found <code>Money::create</code></p>
      <div class="looks__grid" role="group" :aria-label="`${looks.length} looks, one every 10 ms`">
        <button
          v-for="(item, i) in looks"
          :key="item.at"
          type="button"
          :class="{ 'looks__hit': isHit(item) }"
          :aria-pressed="i === chosen"
          :aria-label="`Look at ${item.at} ms: ${item.stack[0]}`"
          @click="chosen = i"
        />
      </div>
      <div class="looks__stack" aria-live="polite">
        <span>Look {{ chosen + 1 }}, at {{ look.at }} ms</span>
        <ol><li v-for="(name, i) in look.stack.slice(0, 4)" :key="i">{{ name }}</li></ol>
      </div>
    </div>
    <CodeTabs :tabs="IN_CODE" label="In your code" />
    <div class="looks__ways">
      <article v-for="way in WAYS" :key="way.name">
        <h3>{{ way.name }}</h3>
        <p>{{ way.text }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.looks {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.looks__panel {
  padding: 22px 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.looks__count {
  font-size: 16px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.looks__count b {
  margin-right: 4px;
  font-size: 30px;
  font-weight: 700;
  color: var(--text);
}

.looks__count code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
}

.looks__grid {
  display: grid;
  grid-template-columns: repeat(11, minmax(0, 1fr));
  gap: 8px;
  margin: 18px 0;
}

.looks__grid button {
  height: 40px;
  border: 1.5px solid var(--line-strong);
  border-radius: 7px;
}

.looks__grid .looks__hit {
  border-color: var(--err);
  background: var(--err);
}

.looks__grid button:hover {
  border-color: var(--text);
}

.looks__grid button[aria-pressed="true"] {
  box-shadow: 0 0 0 2px theme('colors.landing-surface'), 0 0 0 4px var(--text);
}

.looks__grid button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 5px;
}

.looks__stack {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 12px;
  min-height: 112px;
  padding-top: 14px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.looks__stack ol {
  margin: 0;
  padding: 0;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.75;
  color: var(--text-2);
  list-style: none;
}

.looks__stack li:first-child {
  font-weight: 500;
  color: var(--text);
}

.looks__ways {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 12px;
  border-top: 1px solid theme('colors.landing-border');
}

.looks__ways article {
  padding: 20px 24px 0 0;
}

.looks__ways h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.looks__ways p {
  max-width: 34em;
  margin-top: 4px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 899px) {
  .looks {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .looks__panel {
    padding: 16px;
  }

  .looks__grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 7px;
  }

  .looks__grid button {
    height: 44px;
  }

  .looks__stack {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
    min-height: 0;
  }

  .looks__ways {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
