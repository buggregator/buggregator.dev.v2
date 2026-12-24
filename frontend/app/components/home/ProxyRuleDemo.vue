<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'
import CodeRows from '~/components/ui/CodeRows.vue'
import { PROXY_RULES, type ProxyRule, proxyConfig } from '~/data/home-config'
import { codeRows } from '~/shared/lib/code/code-pieces'

// Pick a rule of the HTTP proxy: the request walks as far as it can get, the
// result and the YAML follow. The five results were tried on 2.23.0 (#12114).
// With «Wait 6 s» the proxy waits first and forwards after, so an app that
// leaves at 5 s sends nothing.
const { t } = useI18n()
const rule = ref<ProxyRule>('wait')
const short = computed(() => PROXY_RULES.find(r => r.id === rule.value)!.short)

const wire = ref<HTMLElement | null>(null)
const walker = ref<HTMLElement | null>(null)
useProxyWalk(wire, walker, rule)
</script>

<template>
  <div class="frame break">
    <div class="chips" role="group" :aria-label="t('home.news.label')">
      <p>{{ t('home.news.question') }}</p>
      <button v-for="r in PROXY_RULES" :key="r.id" type="button" :aria-pressed="rule === r.id" @click="rule = r.id">{{ t(`home.news.rules.${r.id}.name`) }}</button>
    </div>
    <div ref="wire" class="wire" aria-hidden="true">
      <b>{{ t('home.news.app') }}<code>timeout: 5.0</code></b>
      <i />
      <b class="mid">HTTP proxy<code>{{ short }}</code></b>
      <i />
      <b>{{ t('home.news.api') }}<code>/v1/captures</code></b>
      <span ref="walker" class="walker"><BrandBug /></span>
    </div>
    <div class="outcome">
      <p aria-live="polite">{{ t(`home.news.rules.${rule}.result`) }}</p>
      <div class="cmd"><pre class="rows" tabindex="0" aria-label="buggregator.yaml"><CodeRows :rows="codeRows(proxyConfig(rule), 'config')" /></pre></div>
    </div>
  </div>
</template>

<style scoped>
/* It has no place before the script measures the wire. */
.walker {
  --bug-paper: var(--surface);

  opacity: 0;
}

@container (max-width: 760px) {
  /* The longest result: the block keeps its height. */
  .outcome > p {
    min-height: 6.4em;
  }
}
</style>
