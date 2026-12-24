<script setup lang="ts">
import { NuxtLink } from '#components'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// HTTP dumps, the mock server or the proxy: who answers the request. The
// blue line is the request, the green one the answer.
type Way = { feature: FeatureId, text: string, stops: string[], ours: string, hasAnswer: boolean }

const WAYS: Way[] = [
  { feature: 'httpDumps', text: 'Nobody has to answer. You want to see what is sent.', stops: ['your app', 'Buggregator'], ours: 'Buggregator', hasAnswer: false },
  { feature: 'mock', text: 'Your app needs an answer, and you write it.', stops: ['your app', 'your rule'], ours: 'your rule', hasAnswer: true },
  { feature: 'proxy', text: 'The real API answers, and you see both sides.', stops: ['app', 'proxy', 'API'], ours: 'proxy', hasAnswer: true },
]
</script>

<template>
  <ul class="ways">
    <li v-for="{ feature, text, stops, ours, hasAnswer } in WAYS" :key="feature">
      <component :is="feature === 'httpDumps' ? 'div' : NuxtLink" class="ways__row" :to="feature === 'httpDumps' ? undefined : FEATURE_PAGES[feature].to">
        <b><FeatureIcon :name="FEATURE_PAGES[feature].icon" />{{ FEATURE_PAGES[feature].label }}</b>
        <p>{{ text }}</p>
        <span class="ways__path" :class="{ 'ways__path--answered': hasAnswer }" aria-hidden="true">
          <template v-for="(stop, i) in stops" :key="stop"><i v-if="i > 0" /><span :class="{ 'ways__ours': stop === ours }">{{ stop }}</span></template>
        </span>
      </component>
    </li>
  </ul>
</template>

<style scoped>
.ways {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ways__row {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr) 270px;
  gap: 28px;
  align-items: center;
  padding: 18px 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  color: var(--text);
  text-decoration: none;
}

div.ways__row {
  border-color: transparent;
  background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 20px) no-repeat, var(--info-bg);
}

a.ways__row:hover {
  border-color: theme('colors.landing-border-hover');
  background: theme('colors.landing-elevated');
}

a.ways__row:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.ways__row b {
  --icon-size: 20px;

  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 17px;
}

.ways__row p {
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.ways__path {
  display: flex;
  align-items: center;
  min-width: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.ways__path span {
  padding: 5px 11px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 7px;
  background: theme('colors.landing-deepest');
  white-space: nowrap;
}

.ways__path .ways__ours {
  border-color: theme('colors.accent.DEFAULT');
  color: var(--text);
}

.ways__path i {
  flex: 1;
  min-width: 18px;
  height: 9px;
  margin: 0 4px;
  border-top: 2px solid theme('colors.accent.DEFAULT');
}

.ways__path--answered i {
  border-bottom: 2px solid theme('colors.ok.DEFAULT');
}

@media (max-width: 1239px) {
  .ways__row {
    grid-template-columns: 200px minmax(0, 1fr) 230px;
    gap: 20px;
  }
}

@media (max-width: 899px) {
  .ways__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 16px 18px;
  }
}
</style>
