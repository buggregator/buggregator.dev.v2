<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'

// Two retries of Guzzle against the same three rules: the usual one never
// runs for a connection that breaks after it was opened. Run with 7.19.1.
const USUAL = '$error instanceof ConnectException'
const ANY = '$error && ! $response'
const retry = (condition: string) => `Middleware::retry(function ($try, $request, $response, $error) {
    return $try < 1 && (
        ${condition}
        || $response?->getStatusCode() === 429
    );
});`

// Widths in px: a try, the pause, the second try.
type Case = { rule: string, tries: [number, number, number] | [number], result: string }
const BUSY: Case = { rule: '429', tries: [5, 44, 5], result: '2 tries' }
const SILENT: Case = { rule: 'No answer', tries: [70, 14, 70], result: '2 tries' }
const RETRIES: Array<{ title: string, verdict: string, isGood: boolean, condition: string, cases: Case[] }> = [
  { title: 'The usual retry', verdict: 'Misses one of three', isGood: false, condition: USUAL, cases: [BUSY, SILENT, { rule: 'Connection lost', tries: [5], result: '1 try, order lost' }] },
  { title: 'Any call without an answer', verdict: 'Catches all three', isGood: true, condition: ANY, cases: [BUSY, SILENT, { rule: 'Connection lost', tries: [5, 28, 5], result: '2 tries' }] },
]
</script>

<template>
  <div class="retries">
    <article v-for="r in RETRIES" :key="r.title" class="retry" :class="{ 'retry--good': r.isGood }">
      <header class="retry__head">
        <h3>{{ r.title }}</h3>
        <b :class="r.isGood ? 'retry__ok' : 'retry__warn'"><FeatureIcon :name="r.isGood ? 'check' : 'alert'" />{{ r.verdict }}</b>
      </header>
      <div class="retry__code"><CodeSample :code="retry(r.condition)" lang="php" :mark="r.condition" /></div>
      <ul class="retry__cases">
        <li v-for="c in r.cases" :key="c.rule">
          <span>{{ c.rule }}</span>
          <span class="retry__tries" aria-hidden="true"><component :is="i % 2 ? 'u' : 'i'" v-for="(width, i) in c.tries" :key="i" :style="{ width: `${width}px` }" /></span>
          <b :class="c.tries.length > 1 ? 'retry__ok' : 'retry__warn'"><FeatureIcon :name="c.tries.length > 1 ? 'check' : 'alert'" />{{ c.result }}</b>
        </li>
      </ul>
    </article>
  </div>
  <p class="retries__note">Run with Guzzle 7.19.1. Guzzle 8 has new exception classes: there the usual retry misses the timeout as well.</p>
</template>

<style scoped>
.retries {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.retry {
  --icon-size: 20px;
  --mark-bg: rgba(251, 191, 36, 0.18);
  --mark-color: #fde68a;

  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.retry--good {
  --mark-bg: rgba(74, 222, 128, 0.16);
  --mark-color: #bbf7d0;
}

.retry__head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
}

.retry__head h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.retry b {
  display: flex;
  gap: 7px;
  align-items: center;
  font-size: 14px;
  font-weight: 700;
}

.retry .retry__head b {
  font-size: 15px;
}

.retry__ok { color: theme('colors.ok.DEFAULT'); }
.retry__warn { color: theme('colors.warn.DEFAULT'); }

.retry__code {
  flex: 1;
  border-block: 1px solid theme('colors.code.border');
  background: theme('colors.code.bg');
}

.retry__cases {
  margin: 0;
  padding: 8px 20px 12px;
  list-style: none;
}

.retry__cases li {
  display: grid;
  grid-template-columns: 128px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  min-height: 44px;
  font-size: 15px;
}

.retry__cases li + li {
  border-top: 1px solid theme('colors.landing-border');
}

.retry__tries {
  display: flex;
  gap: 5px;
  align-items: center;
}

.retry__tries i {
  height: 10px;
  min-width: 5px;
  border-radius: 3px;
  background: #eb6263;
}

.retry__tries u {
  flex: none;
  height: 0;
  border-top: 2px dotted theme('colors.landing-border-hover');
}

.retries__note {
  max-width: 56em;
  margin-top: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .retries {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .retry__head {
    padding: 14px;
  }

  .retry__cases {
    padding: 6px 14px 10px;
  }

  .retry__cases li {
    grid-template-columns: 104px minmax(0, 1fr) auto;
    gap: 10px;
    font-size: 14px;
  }
}
</style>
