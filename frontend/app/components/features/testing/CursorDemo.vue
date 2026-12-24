<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import { TIMES_ICON } from '~/components/features/testing/testing-icons'
import { SHOP } from '~/data/testing-demo'

// Two SMS, one of an earlier test: which one the waiting call answers with.
const hasCursor = ref(false)

const code = computed(() => hasCursor.value
  ? `bg.waitForSms({ to, since })\n// answers after 390 ms: ${SHOP.code}`
  : `bg.waitForSms({ to })\n// answers after 1 ms: ${SHOP.oldCode}`)
</script>

<template>
  <div class="cursor">
    <FeatureSwitch v-model="hasCursor">Pass <code class="cursor__name">since</code></FeatureSwitch>
    <div class="cursor__grid">
      <ol class="cursor__box">
        <li class="cursor__sms" :class="hasCursor ? 'cursor__sms--old' : 'cursor__sms--picked'">
          <span class="cursor__time">14:20:07</span><span><b>{{ SHOP.oldCode }}</b> is your Northwind code.</span>
        </li>
        <li class="cursor__line" :class="{ 'cursor__line--on': hasCursor }">
          {{ hasCursor ? 'cursor: only what comes after this' : 'the test starts here' }}
        </li>
        <li class="cursor__sms" :class="{ 'cursor__sms--picked': hasCursor }">
          <span class="cursor__time">14:39:02</span><span><b>{{ SHOP.code }}</b> is your Northwind code.</span>
        </li>
      </ol>
      <div aria-live="polite">
        <div class="cursor__code"><CodeSample :code="code" lang="js" /></div>
        <p v-if="hasCursor" class="cursor__result cursor__result--good">
          <FeatureIcon name="check" /><span><b>Thank you.</b> It waited for the new SMS.</span>
        </p>
        <p v-else class="cursor__result">
          <FeatureIcon :svg="TIMES_ICON" /><span><b>Wrong code.</b> The SMS of an earlier test matched first.</span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cursor {
  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.cursor__name {
  margin-left: -4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
}

.cursor__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  margin-top: 20px;
}

.cursor__box {
  margin: 0;
  padding: 0;
  list-style: none;
}

.cursor__sms {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 13px 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface-2);
  font-size: 15.5px;
  color: var(--text);
}

.cursor__sms b {
  font-family: "JetBrains Mono", monospace;
  font-weight: 700;
  color: var(--text);
}

.cursor__time {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: var(--text-3);
}

.cursor__sms--picked {
  border-color: var(--accent);
  background: var(--accent);
}

.cursor__sms--picked,
.cursor__sms--picked b,
.cursor__sms--picked .cursor__time {
  color: var(--on-accent);
}

.cursor__sms--old {
  border-style: dashed;
  background: none;
}

.cursor__sms--old,
.cursor__sms--old b {
  color: theme('colors.on-dark.secondary');
}

.cursor__sms--old b {
  font-weight: 500;
}

.cursor__line {
  --line-color: var(--line);

  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 0;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.cursor__line::before,
.cursor__line::after {
  content: "";
  flex: 1;
  border-top: 2px dashed var(--line-color);
}

.cursor__line--on {
  --line-color: theme('colors.accent.DEFAULT');

  color: theme('colors.accent.hover');
}

.cursor__code {
  margin-bottom: 14px;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.cursor__result {
  --icon-size: 24px;

  display: flex;
  gap: 11px;
  align-items: center;
  font-size: 17px;
  line-height: 1.5;
}

.cursor__result .feature-icon {
  color: theme('colors.err.DEFAULT');
}

.cursor__result--good .feature-icon {
  color: theme('colors.ok.DEFAULT');
}

@media (max-width: 899px) {
  .cursor__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .cursor {
    padding: 16px;
  }
}
</style>
