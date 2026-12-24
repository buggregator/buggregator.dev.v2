<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import { ERROR_CASES, ERROR_SOURCES, type ErrorSource } from '~/data/testing-demo'
import { errorSummary, judge, noErrorsCommand } from '~/shared/lib/testing/error-sources'

// `include` of the last check: three sources, and what each makes of six cases.
const isOn = reactive<Record<ErrorSource, boolean>>({ sentry: true, monolog_error: false, proxy_5xx: false })
const included = computed(() => ERROR_SOURCES.filter(source => isOn[source]))
const judged = computed(() => judge(ERROR_CASES, included.value))
</script>

<template>
  <div class="sources">
    <div class="sources__bar">
      <div class="sources__switches" role="group" aria-label="What to check">
        <FeatureSwitch v-for="source in ERROR_SOURCES" :key="source" v-model="isOn[source]" class="sources__switch">{{ source }}</FeatureSwitch>
      </div>
      <p class="sources__summary" aria-live="polite">{{ errorSummary(judged, included) }}</p>
    </div>
    <ul>
      <li v-for="item in judged" :key="item.text" :class="{ 'sources__error': item.isError }">
        <FeatureIcon :name="item.icon" /><span>{{ item.text }}</span><span class="sources__verdict">{{ item.verdict }}</span>
      </li>
    </ul>
    <div class="sources__code"><CodeSample :code="noErrorsCommand(included)" lang="sh" is-wrapped /></div>
  </div>
</template>

<style scoped>
.sources {
  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.sources__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.sources__switches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.sources__switch {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
}

.sources__summary {
  font-size: 22px;
  font-weight: 700;
}

.sources ul {
  margin: 0 0 18px;
  padding: 0;
  list-style: none;
}

.sources li {
  --icon-size: 18px;

  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  min-height: 46px;
  padding: 7px 10px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 15.5px;
  color: theme('colors.code.text');
}

.sources li .feature-icon {
  color: theme('colors.on-dark.secondary');
}

.sources__verdict {
  padding: 0 6px;
  border: 1px solid var(--line);
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  color: var(--text-3);
}

.sources li.sources__error {
  color: var(--text);
}

.sources li.sources__error .feature-icon {
  color: var(--err);
}

.sources__error .sources__verdict {
  border-color: var(--err-line);
  background: var(--err-bg);
  color: var(--err);
}

.sources__code {
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

@media (max-width: 599px) {
  .sources {
    padding: 16px;
  }

  .sources li {
    grid-template-columns: 20px minmax(0, 1fr);
    gap: 4px 10px;
    padding: 10px 0;
  }

  .sources__verdict {
    grid-column: 2;
    justify-self: start;
  }
}
</style>
