<script setup lang="ts">
import MarkedText from '~/components/features/mock-server/MarkedText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CLOSE_MISSES } from '~/data/mock-demo'

// Four real calls without an answer, each next to the rule that was close.
</script>

<template>
  <ul class="misses">
    <li v-for="miss in CLOSE_MISSES" :key="miss.id">
      <div><h3>Your app called</h3><MarkedText :text="miss.call" /></div>
      <div><h3>{{ miss.ruleTitle }}</h3><MarkedText :text="miss.rule" /></div>
      <p><FeatureIcon name="alert" /><span>{{ miss.why }}<small>{{ miss.reason }}</small></span></p>
    </li>
  </ul>
  <p class="misses-note">A condition checks a header, a JSON field or a form field. Stripe’s PHP SDK sends a form: if your code loses the email, it gets a 404, not a 200.</p>
</template>

<style scoped>
.misses {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.misses li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 250px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.misses li > * {
  min-width: 0;
  padding: 14px 18px;
}

.misses li > * + * {
  border-left: 1px solid theme('colors.landing-border');
}

/* Orange is what the app got wrong; what the rule wants is blue. */
.misses li > :nth-child(2) {
  --mark-bg: var(--info-line);
  --mark-color: var(--text);
}

.misses h3 {
  margin-bottom: 5px;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  color: theme('colors.on-dark.secondary');
}

.misses p {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
}

.misses p :deep(.feature-icon) {
  color: theme('colors.warn.DEFAULT');
}

.misses small {
  display: block;
  margin-top: 3px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.misses-note {
  max-width: 46em;
  margin-top: 18px;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text-2);
}

@media (max-width: 899px) {
  .misses li {
    grid-template-columns: minmax(0, 1fr);
  }

  .misses li > * + * {
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }
}
</style>
