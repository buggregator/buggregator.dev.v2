<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import { ASK, LARAVEL, MONOLOG, OTEL, SENTRY } from './samples'
</script>

<template>
  <div class="in-code">
    <div>
      <h3>Your services send</h3>
      <CodeTabs :tabs="[MONOLOG, LARAVEL, SENTRY, OTEL]" label="Send logs" />
      <p>
        Sentry and OpenTelemetry add the trace id themselves. For Monolog, a
        <a href="https://docs.buggregator.dev/config/logs.html#all-lines-of-one-request" target="_blank" rel="noopener">short processor</a>
        does it.
      </p>
    </div>
    <div>
      <h3>Your script asks</h3>
      <CodeTabs :tabs="[ASK]" label="Read logs" />
    </div>
  </div>
</template>

<style scoped>
.in-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.in-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.in-code p {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.in-code a {
  display: inline-block;
  padding: 4px 0;
  border-radius: 4px;
  text-decoration: underline;
  color: theme('colors.accent.DEFAULT');
}

.in-code a:hover {
  color: theme('colors.accent.hover');
}

.in-code a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .in-code a {
    padding: 11px 0;
  }
}
</style>
