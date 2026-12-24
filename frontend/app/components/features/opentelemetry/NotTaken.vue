<script setup lang="ts">
import { FEATURE_PAGES } from '~/data/features'
</script>

<!-- Four things that do not arrive, each with the answer copied from its run
     (otlp-runs.ts has the versions) and the way out. -->
<template>
  <ul class="not-taken">
    <li>
      <div>
        <b>TLS</b>
        <small><code>https://127.0.0.1:4318</code></small>
      </div>
      <p class="not-taken__answer">SSLException: Unsupported or unrecognized SSL message</p>
      <p>Use <code>http://</code>. All ports answer without TLS.</p>
    </li>
    <li>
      <div>
        <b>Profiles</b>
        <small><code>POST :4318/v1development/profiles</code></small>
      </div>
      <p class="not-taken__answer">404 page not found</p>
      <p>Traces, logs and metrics only. For profiles there is <NuxtLink :to="FEATURE_PAGES.profiler.to">Profiler</NuxtLink>.</p>
    </li>
    <li>
      <div>
        <b>The <code>sentry</code> exporter of the Collector</b>
        <small>the old setup with a DSN</small>
      </div>
      <p class="not-taken__answer">'sentryexporter.Config' has invalid keys: dsn</p>
      <p>It stopped working in Collector contrib 0.145.0. Use the exporter above.</p>
    </li>
    <li>
      <div>
        <b>Spans with broken ids</b>
        <small>a trace id is 16 bytes, a span id 8</small>
      </div>
      <p class="not-taken__answer not-taken__answer--partly">"rejectedSpans": "1", "errorMessage": "some records had an invalid trace or span id"</p>
      <p>The good spans of the same batch are stored.</p>
    </li>
  </ul>
</template>

<style scoped>
.not-taken {
  margin: 0;
  padding: 0;
  list-style: none;
}

.not-taken li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
  padding: 20px 0;
  border-top: 1px solid theme('colors.landing-border');
  line-height: 1.6;
}

.not-taken b {
  display: block;
  font-weight: 600;
}

.not-taken small {
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.not-taken p {
  font-size: 15px;
  color: theme('colors.on-dark.secondary');
}

.not-taken code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.88em;
  font-weight: 500;
  font-variant-ligatures: none;
  overflow-wrap: anywhere;
  color: #fff;
}

.not-taken .not-taken__answer {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.65;
  overflow-wrap: anywhere;
  color: #fecdd3;
}

.not-taken .not-taken__answer--partly {
  color: #fde68a;
}

.not-taken a {
  border-radius: 4px;
  text-decoration: underline;
  text-underline-offset: 3px;
  color: theme('colors.accent.DEFAULT');
}

.not-taken a:hover {
  color: theme('colors.accent.hover');
}

.not-taken a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 899px) {
  .not-taken li {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
}

@media (max-width: 767px) {
  .not-taken a {
    display: inline-block;
    padding: 10px 0;
  }
}
</style>
