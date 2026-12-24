<script setup lang="ts">
import CodeBox from '~/components/features/http-proxy/CodeBox.vue'
import CodeWords from '~/components/ui/CodeWords.vue'
import { CLIENT_VERSIONS, HTTP_CLIENTS, PROXY_HOLDS_S } from '~/data/proxy-demo'

// Ten HTTP clients against an API that never answers: how long each waited
// with its default settings, and the setting of the chosen one.
const chosen = ref(0)
const client = computed(() => HTTP_CLIENTS[chosen.value]!)

const waited = (seconds: number) => (seconds < PROXY_HOLDS_S ? `${seconds} s` : `${PROXY_HOLDS_S / 60} min`)
const MINUTES = [0, 1, 2, 3, 4, 5]
</script>

<template>
  <div class="silent">
    <div>
      <div role="group" aria-label="HTTP clients" class="silent__list">
        <button v-for="(c, i) in HTTP_CLIENTS" :key="c.name" type="button" class="silent__client" :aria-pressed="chosen === i" @click="chosen = i">
          <b>{{ c.name }}<small>{{ c.limit }}</small></b>
          <span class="silent__track"><i :class="{ 'silent__bar--endless': !c.gaveUp }" :style="{ width: `${c.seconds / PROXY_HOLDS_S * 100}%` }" /></span>
          <em>{{ waited(c.seconds) }}</em>
        </button>
      </div>
      <div class="silent__axis" aria-hidden="true">
        <div><span v-for="m in MINUTES" :key="m" :style="{ left: `${m * 20}%` }">{{ m === 5 ? '5 min' : m }}</span></div>
      </div>
      <div class="silent__key">
        <span><i />has its own limit</span>
        <span><i class="silent__bar--endless" />waited until the proxy hung up</span>
      </div>
    </div>
    <div class="silent__setting" aria-live="polite">
      <h3>{{ client.name }}</h3>
      <p><CodeWords :text="client.text" /></p>
      <CodeBox :code="client.code" :lang="client.lang" :mark="client.mark" />
      <p class="silent__ended">With its default settings it ended with</p>
      <CodeBox :code="client.error" lang="env" />
    </div>
  </div>
  <p class="silent__versions">{{ CLIENT_VERSIONS }}</p>
</template>

<style scoped>
.silent {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.silent__list {
  display: grid;
  gap: 4px;
}

.silent__client,
.silent__axis {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr) 62px;
  gap: 14px;
}

.silent__client {
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 9px;
  text-align: left;
}

.silent__client:hover {
  background: theme('colors.landing-surface');
}

.silent__client[aria-pressed="true"] {
  background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 20px) no-repeat, var(--surface-2);
}

.silent__client:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.silent__client b {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}

.silent__client small {
  display: block;
  font-size: 12.5px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.silent__client em {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-style: normal;
  font-weight: 500;
  text-align: right;
}

.silent__track {
  position: relative;
  height: 14px;
  border-radius: 4px;
  background: theme('colors.landing-elevated');
}

.silent__track i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 4px;
  background: var(--blue-500);
}

.silent__track .silent__bar--endless {
  background: repeating-linear-gradient(115deg, var(--accent) 0 8px, var(--orange-600) 8px 12px);
}

.silent__axis {
  padding: 4px 13px 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: theme('colors.on-dark.secondary');
}

.silent__axis div {
  position: relative;
  grid-column: 2;
  height: 18px;
}

.silent__axis span {
  position: absolute;
  white-space: nowrap;
  transform: translateX(-50%);
}

.silent__key {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 14px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.silent__key span {
  display: flex;
  gap: 8px;
  align-items: center;
}

.silent__key i {
  width: 18px;
  height: 10px;
  border-radius: 3px;
  background: var(--blue-500);
}

.silent__key .silent__bar--endless {
  background: repeating-linear-gradient(115deg, var(--accent) 0 5px, var(--orange-600) 5px 8px);
}

.silent__setting {
  min-width: 0;
}

.silent__setting h3 {
  margin-bottom: 6px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.silent__setting p {
  margin-bottom: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.silent__setting .silent__ended {
  margin: 16px 0 8px;
}

.silent__versions {
  max-width: 56em;
  margin-top: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1239px) {
  .silent {
    gap: 24px;
  }

  .silent__client,
  .silent__axis {
    grid-template-columns: 150px minmax(0, 1fr) 56px;
    gap: 10px;
  }
}

@media (max-width: 999px) {
  .silent {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .silent__client {
    grid-template-columns: minmax(0, 1fr) 56px;
    gap: 4px 10px;
    padding: 9px 10px;
  }

  .silent__track {
    grid-row: 2;
    grid-column: 1 / -1;
  }

  .silent__axis {
    grid-template-columns: minmax(0, 1fr);
    padding: 2px 11px 0;
  }

  .silent__axis div {
    grid-column: 1;
  }

  .silent__axis span:first-child { transform: none; }
  .silent__axis span:last-child { transform: translateX(-100%); }
}
</style>
