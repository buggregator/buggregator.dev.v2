<script setup lang="ts">
import { CSP_ICONS } from '~/components/features/csp-reports/csp-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { SITE_ICONS } from '~/data/feature-icons'

// The three ways to name the address on a local http page, measured with
// Chromium against server 2.23.0 (#12113).
const LANES = [
  { title: 'report-uri', code: 'report-uri http://localhost:8000/csp/shop', reports: 7, text: 'Works on http and https.' },
  { title: 'report-to', code: 'Reporting-Endpoints: buggregator="http://localhost:8000/…"\nreport-to buggregator', reports: 0, text: 'The console does not say so.' },
  { title: 'Both', code: 'report-uri http://localhost:8000/csp/shop;\nreport-to buggregator', reports: 0, text: 'Worse than report-uri alone.' },
]

const lanes = ref<HTMLElement | null>(null)
const isOnScreen = useOnScreen(lanes)
</script>

<template>
  <div>
    <ul ref="lanes" class="csp-lanes" :class="{ 'is-away': !isOnScreen }">
      <li v-for="lane in LANES" :key="lane.title" :class="{ 'csp-lanes--silent': !lane.reports }">
        <div>
          <h3>{{ lane.title }}</h3>
          <code>{{ lane.code }}</code>
        </div>
        <div class="csp-lanes__wire" aria-hidden="true">
          <span>Browser</span><i /><FeatureIcon v-if="!lane.reports" :svg="CSP_ICONS.times" class="csp-lanes__stop" />
        </div>
        <div class="csp-lanes__result">
          <b><FeatureIcon :svg="lane.reports ? SITE_ICONS.check : CSP_ICONS.times" />{{ lane.reports }} reports</b>
          <span>{{ lane.text }}</span>
        </div>
      </li>
    </ul>
    <p class="csp-lanes__hint">
      Have https on both sides? Then use <code>report-to</code>. An endpoint named <code>default</code> also gets the
      browser’s warnings about outdated features, and Buggregator lists them too.
    </p>
  </div>
</template>

<style scoped>
.csp-lanes {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.csp-lanes > li {
  display: grid;
  grid-template-columns: minmax(0, 430px) minmax(0, 1fr) 220px;
  gap: 26px;
  align-items: center;
  padding: 20px 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.csp-lanes h3 {
  margin-bottom: 6px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.csp-lanes code {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.65;
  color: theme('colors.code.string');
  white-space: pre-line;
  overflow-wrap: anywhere;
}

/* A report on its way; `--from` is where the wire starts, after «Browser». */
.csp-lanes__wire {
  --from: 66px;
  --stop: 55%;

  position: relative;
  display: flex;
  align-items: center;
  height: 34px;
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.csp-lanes__wire::before {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  left: var(--from);
  border-top: 2px dashed theme('colors.landing-border-hover');
}

.csp-lanes--silent .csp-lanes__wire::before {
  right: calc(100% - var(--stop));
}

.csp-lanes__wire i {
  position: absolute;
  top: 50%;
  left: calc(100% - 12px);
  width: 12px;
  height: 12px;
  margin-top: -6px;
  border-radius: 50%;
  background: theme('colors.ok.DEFAULT');
}

.csp-lanes--silent .csp-lanes__wire i {
  left: calc(var(--stop) - 14px);
  background: theme('colors.err.DEFAULT');
}

.csp-lanes__stop {
  --icon-size: 22px;

  position: absolute;
  top: 50%;
  left: calc(var(--stop) + 2px);
  margin-top: -11px;
  color: theme('colors.err.DEFAULT');
}

.csp-lanes__result b {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: theme('colors.ok.DEFAULT');
}

.csp-lanes--silent .csp-lanes__result b {
  color: theme('colors.err.DEFAULT');
}

.csp-lanes__result > span {
  display: block;
  margin-top: 2px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.csp-lanes__hint {
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.csp-lanes__hint code {
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  color: theme('colors.code.string');
}

@media (prefers-reduced-motion: no-preference) {
  .csp-lanes__wire i {
    animation: csp-arrive 3s linear 4;
  }

  .csp-lanes--silent .csp-lanes__wire i {
    animation-name: csp-stop;
  }
}

@keyframes csp-arrive {
  0% { left: var(--from); opacity: 0; }
  8%, 92% { opacity: 1; }
  100% { left: calc(100% - 12px); opacity: 0; }
}

@keyframes csp-stop {
  0% { left: var(--from); opacity: 0; }
  8% { opacity: 1; }
  55%, 80% { left: calc(var(--stop) - 14px); opacity: 1; }
  100% { left: calc(var(--stop) - 14px); opacity: 0; }
}

@media (max-width: 1279px) {
  .csp-lanes > li {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) 190px;
    gap: 20px;
  }
}

@media (max-width: 899px) {
  .csp-lanes > li {
    grid-template-columns: minmax(0, 1fr);
  }

  .csp-lanes__wire {
    max-width: 420px;
  }
}
</style>
