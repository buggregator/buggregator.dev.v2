<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { HomeFeatureId } from '~/data/home-features'
import { isTrouble, PICTURE_BARS, PICTURE_COLUMNS, PICTURE_LINES } from '~/data/home-pictures'

// A small drawing of one feature, HTML only. Hover plays its bars once.
const props = defineProps<{ feature: HomeFeatureId }>()
const lines = PICTURE_LINES[props.feature]
const rows = PICTURE_BARS[props.feature]
</script>

<template>
  <span class="picture" aria-hidden="true">
    <span v-if="lines" class="picture__lines">
      <span v-for="(l, i) in lines" :key="i" :class="[`is-${l.tone}`, l.lit && `is-lit-${l.lit}`]">
        <FeatureIcon v-if="l.icon" :name="l.icon" />
        <em v-if="l.word && !l.word.isLast" :class="`is-${l.word.tone}`">{{ l.word.text }}&nbsp;</em>{{ l.text }}<em v-if="l.word?.isLast" :class="`is-${l.word.tone}`">{{ l.word.text }}</em>
      </span>
    </span>

    <span v-else-if="rows" class="picture__bars">
      <span v-for="(row, i) in rows" :key="i">
        <em v-if="row.label">{{ row.label }}</em>
        <span><i v-for="(b, j) in row.bars" :key="j" :style="{ left: `${b.from}%`, width: `${b.width}%`, background: b.color }" /></span>
      </span>
    </span>

    <span v-else-if="feature === 'metrics'" class="picture__columns">
      <i v-for="(c, i) in PICTURE_COLUMNS" :key="i" :class="{ 'is-trouble': isTrouble(c) }" :style="{ height: `${c}%` }" />
    </span>

    <span v-else-if="feature === 'csp'" class="picture__page">
      <span>northwind.example</span><span>script-src</span><span class="is-error"><FeatureIcon name="blocked" />pay-widget.js</span>
    </span>

    <span v-else-if="feature === 'proxy'" class="picture__chain">
      <b>app</b><i /><b class="is-warn"><FeatureIcon name="clock" />6 s</b><i /><b>API</b>
    </span>

    <span v-else-if="feature === 'queues'" class="picture__chain is-solid">
      <b class="is-error"><FeatureIcon name="times" />1</b><i /><b class="is-error"><FeatureIcon name="times" />2</b><i /><b class="is-ok"><FeatureIcon name="check" />3</b>
    </span>

    <span v-else-if="feature === 'email'" class="picture__paper">
      <b>Northwind</b><span>Your payment did not go through</span><i class="picture__button" />
    </span>

    <span v-else-if="feature === 'htmlPages'" class="picture__paper">
      <b>Nightly run</b><i class="picture__progress" /><span>128 passed, 2 failed</span>
    </span>

    <span v-else-if="feature === 'sms'" class="picture__sms">Your Northwind code is <em class="is-info">482913</em></span>

    <span v-else-if="feature === 'llm'" class="picture__chat">
      <span>Did you take my money?</span><span>get_order → payment_failed</span>
    </span>

    <span v-else-if="feature === 'broadcast'" class="picture__channel">
      <FeatureIcon name="broadcast" /><span class="is-dim">orders.20418</span><span class="is-plain">OrderShipped</span>
    </span>

    <span v-else-if="feature === 'cron'" class="picture__days"><i v-for="day in 21" :key="day" :class="{ 'is-missed': day === 17 }" /></span>

    <span v-else class="picture__clients">
      <span v-for="i in 4" :key="i" :class="{ 'is-mine': i % 2 === 0 }"><i />{{ i % 2 ? 'ci-runner' : 'ada-laptop' }}</span>
    </span>
  </span>
</template>

<style scoped>
.picture {
  --icon-size: 14px;

  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  overflow: hidden;
  height: 104px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border-default);
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 1.8;
  color: #d1d5db;
  background: var(--app-bg);
}

.picture em { font-style: normal; }
.is-dim { color: var(--app-dim); }
.is-plain { color: #fff; }
.is-code { color: var(--code-string); }
.is-ok { color: var(--ok); }
.is-warn { color: var(--warn); }
.is-error { color: var(--err); }
.is-info { color: var(--sky); }

.picture__lines {
  display: grid;
  margin: 0 -14px;
}

.picture__lines > span {
  overflow: hidden;
  padding: 0 14px;
  white-space: pre;
}

.picture__lines .feature-icon {
  margin-right: 6px;
  vertical-align: -2px;
}

.is-lit-error { background: rgba(251, 113, 133, 0.22); }
.is-lit-warn { background: rgba(251, 191, 36, 0.2); }

.picture__bars {
  display: grid;
  gap: 6px;
}

.picture__bars > span {
  display: flex;
  align-items: center;
  height: 13px;
}

.picture__bars em {
  flex: none;
  width: 34px;
  font-size: 11px;
  color: var(--app-dim);
}

.picture__bars > span > span {
  position: relative;
  flex: 1;
  height: 11px;
}

.picture__bars i {
  position: absolute;
  height: 100%;
  border-radius: 3px;
}

.picture__columns {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 72px;
}

.picture__columns i {
  flex: 1;
  background: #338ced;
}

.picture__columns .is-trouble { background: #e76624; }

.picture__page {
  display: grid;
  overflow: hidden;
  padding-bottom: 4px;
  border: 1px solid var(--app-line);
  border-radius: 7px;
}

.picture__page > span { padding: 0 9px; }

.picture__page > span:first-child {
  font-size: 11px;
  color: var(--app-dim);
  background: var(--app-bar);
}

.picture__page .feature-icon {
  margin-right: 6px;
  vertical-align: -2px;
}

.picture__chain {
  display: flex;
  align-items: center;
}

.picture__chain b {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border: 1px solid #4b5563;
  border-radius: 6px;
  font-weight: 500;
  white-space: nowrap;
}

.picture__chain b[class] { border-color: currentColor; }

.picture__chain i {
  flex: 1;
  min-width: 8px;
  border-top: 2px dashed #4b5563;
}

.picture__chain.is-solid i { border-top: 2px solid var(--app-line); }

.picture__paper {
  display: grid;
  padding: 9px 12px;
  border-radius: 7px;
  font-family: var(--font-ui);
  line-height: 1.5;
  color: #111827;
  background: #fff;
}

.picture__paper span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picture__button {
  width: 62px;
  height: 14px;
  margin-top: 5px;
  border-radius: 3px;
  background: #111827;
}

.picture__progress {
  height: 8px;
  margin: 6px 0;
  border-radius: 4px;
  background: linear-gradient(90deg, #16a34a 97%, #ef4444 97%);
}

.picture__sms {
  max-width: 210px;
  padding: 9px 13px;
  border-radius: 14px 14px 14px 4px;
  font-family: var(--font-ui);
  font-size: 13px;
  line-height: 1.4;
  color: #fff;
  background: var(--app-line);
}

.picture__chat {
  display: grid;
  gap: 7px;
  font-family: var(--font-ui);
}

.picture__chat span {
  overflow: hidden;
  max-width: 100%;
  padding: 3px 10px;
  border-radius: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picture__chat span:first-child {
  justify-self: end;
  color: #fff;
  background: var(--accent-blue-strong-hover);
}

.picture__chat span:last-child {
  justify-self: start;
  border: 1px solid var(--app-line);
  font-family: var(--font-mono);
  font-size: 11.5px;
  background: var(--app-bar);
}

.picture__channel {
  --icon-size: 26px;

  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2px 10px;
  align-items: center;
}

.picture__channel .feature-icon {
  grid-row: 1 / 3;
  color: var(--teal);
}

.picture__days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.picture__days i {
  height: 20px;
  border-radius: 3px;
  background: rgba(74, 222, 128, 0.42);
}

.picture__days .is-missed {
  border: 2px dashed var(--err);
  background: none;
}

.picture__clients > span {
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 19px;
  color: #8b93a0;
}

.picture__clients i {
  width: 9px;
  height: 9px;
  border-radius: 2px;
  background: var(--app-line);
}

.picture__clients .is-mine { color: #fff; }
.picture__clients .is-mine i { background: var(--accent-blue); }

a:hover .picture__bars i {
  transform-origin: left;
  animation: picture-grow 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
}

a:hover .picture__columns i {
  transform-origin: bottom;
  animation: picture-rise 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes picture-grow { from { transform: scaleX(0); } }
@keyframes picture-rise { from { transform: scaleY(0); } }

@media (max-width: 767px) {
  .picture {
    height: 98px;
    padding: 10px 12px;
    font-size: 11px;
  }

  .picture__lines { margin: 0 -12px; }
  .picture__lines > span { padding: 0 12px; }
}
</style>
