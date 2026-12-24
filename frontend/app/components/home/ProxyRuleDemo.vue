<script setup lang="ts">
import YamlText from '~/components/home/YamlText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { PROXY_RULES, type ProxyRule, proxyConfig } from '~/data/home-config'

// Pick a rule of the HTTP proxy: the picture, the result and the YAML follow.
// The five results were tried on 2.23.0 (#12114). With «Wait 6 s» the proxy
// waits first and forwards after, so an app that leaves at 5 s sends nothing.
const { t } = useI18n()
const rule = ref<ProxyRule>('wait')
const short = computed(() => PROXY_RULES.find(r => r.id === rule.value)!.short)
</script>

<template>
  <div class="proxy-demo" :data-rule="rule">
    <div class="proxy-demo__pick">
      <p>{{ t('home.news.question') }}</p>
      <div class="home-chips" role="group" :aria-label="t('home.news.label')">
        <button v-for="r in PROXY_RULES" :key="r.id" type="button" :aria-pressed="rule === r.id" @click="rule = r.id">{{ t(`home.news.rules.${r.id}.name`) }}</button>
      </div>
    </div>
    <div class="proxy-demo__way" aria-hidden="true">
      <div class="proxy-demo__node">{{ t('home.news.app') }}<code>timeout: 5.0</code></div>
      <div class="proxy-demo__wire is-first"><i /></div>
      <div class="proxy-demo__node is-proxy"><span><FeatureIcon name="proxy" />HTTP proxy</span><code>{{ short }}</code></div>
      <div class="proxy-demo__wire is-second"><i /></div>
      <div class="proxy-demo__node">{{ t('home.news.api') }}<code>/v1/captures</code></div>
    </div>
    <div class="proxy-demo__result">
      <p aria-live="polite">{{ t(`home.news.rules.${rule}.result`) }}</p>
      <div class="home-code"><pre class="home-pre" tabindex="0" aria-label="buggregator.yaml"><YamlText :yaml="proxyConfig(rule)" /></pre></div>
    </div>
  </div>
</template>

<style scoped>
.proxy-demo {
  padding: 26px 28px;
  border: 1px solid var(--border-default);
  border-radius: 16px;
  background: var(--bg-surface);
}

.proxy-demo__pick {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 18px;
  font-weight: 600;
}

.proxy-demo__way {
  display: grid;
  grid-template-columns: auto minmax(30px, 1fr) auto minmax(30px, 1fr) auto;
  align-items: center;
  margin: 30px 0;
}

.proxy-demo__node {
  min-width: 176px;
  padding: 14px 18px;
  border: 1px solid var(--home-line);
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  background: var(--bg-base);
}

.proxy-demo__node code {
  display: block;
  margin-top: 3px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  color: var(--text-on-dark-secondary);
}

.proxy-demo__node.is-proxy {
  border-color: var(--accent-blue);
}

.is-proxy > span {
  --icon-size: 20px;

  display: flex;
  align-items: center;
  gap: 9px;
}

.is-proxy .feature-icon {
  color: var(--accent-blue);
}

.proxy-demo__wire {
  --dash: linear-gradient(90deg, var(--home-line) 50%, transparent 0) 0 0 / 12px 2px;

  position: relative;
  height: 2px;
  background: var(--home-line);
}

.proxy-demo__wire i {
  position: absolute;
  top: -5px;
  left: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent-blue);
  animation: fly 1.6s linear infinite;
}

.is-second i {
  animation-delay: 0.8s;
}

@keyframes fly {
  0% { left: 0; opacity: 0; }
  12%, 88% { opacity: 1; }
  100% { left: calc(100% - 12px); opacity: 0; }
}

/* With any rule on, nothing reaches the API. */
[data-rule]:not([data-rule="off"]) .is-second,
[data-rule="drop"] .is-first {
  background: var(--dash);
}

[data-rule]:not([data-rule="off"]) .is-second i,
[data-rule="drop"] .is-first i {
  display: none;
}

[data-rule="wait"] .is-first i {
  background: var(--warn);
  animation-duration: 4.8s;
}

[data-rule="answer500"] .is-first i {
  background: var(--err);
}

[data-rule="hang"] .is-first i {
  left: 45%;
  background: var(--text-on-dark-secondary);
  animation: none;
}

.proxy-demo__result {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 28px;
  align-items: center;
}

.proxy-demo__result > p {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  text-wrap: balance;
}

.proxy-demo__result .home-pre {
  min-height: 170px;
}

@media (max-width: 1199px) {
  .proxy-demo__node {
    min-width: 0;
  }
}

@media (max-width: 767px) {
  .proxy-demo {
    padding: 18px 16px;
  }

  .proxy-demo__way {
    grid-template-columns: minmax(0, 1fr);
    margin: 20px 0;
  }

  .proxy-demo__wire {
    --dash: linear-gradient(var(--home-line) 50%, transparent 0) 0 0 / 2px 8px;

    width: 2px;
    height: 26px;
    margin: auto;
  }

  .proxy-demo__wire i {
    top: 0;
    left: -5px;
    animation-name: fall;
  }

  [data-rule="hang"] .is-first i {
    top: 8px;
    left: -5px;
  }

  @keyframes fall {
    0% { top: 0; opacity: 0; }
    20%, 80% { opacity: 1; }
    100% { top: 14px; opacity: 0; }
  }

  .proxy-demo__result {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .proxy-demo__result > p {
    min-height: 102px;
    font-size: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .proxy-demo__wire i {
    display: none;
  }
}
</style>
