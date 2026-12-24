<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import AppShot from '~/components/features/page/AppShot.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import SmtpTalk from '~/components/features/email/SmtpTalk.vue'
import { useTalkPlayback } from '~/components/features/email/useTalkPlayback'
import { SMTP_CASES } from '~/data/email-demo'

// What the app gets when the mail server refuses, waits or hangs up.
const { chosen, finished, said, play } = useTalkPlayback(SMTP_CASES, 'full')
const yaml = computed<CodeTab[]>(() => [{ id: 'yaml', label: 'buggregator.yaml', lang: 'yaml', code: finished.value.yaml }])
</script>

<template>
  <div>
    <div class="rules">
      <div class="rules__cases" role="group" aria-label="What the mail server does">
        <button v-for="item in SMTP_CASES" :key="item.id" type="button" :aria-pressed="item.id === chosen.id" @click="play(item.id)">
          {{ item.title }}<span>{{ item.about }}</span>
        </button>
      </div>
      <SmtpTalk :talk="chosen.talk" :said="said" />
      <div class="rules__outcome" aria-live="polite">
        <div>
          <h3>Your app gets</h3>
          <CodeSample class="rules__result" :code="finished.result" lang="python" />
          <p><b v-if="finished.meaning.strong">{{ `${finished.meaning.strong} ` }}</b>{{ finished.meaning.text }}</p>
        </div>
        <div>
          <h3>Buggregator keeps</h3>
          <div class="rules__kept">
            <span v-if="finished.tag" class="rules__tag"><FeatureIcon name="blocked" />{{ finished.tag }}</span>
            <b>Your order NW-20418 is on its way</b>
            <small>{{ finished.kept }}</small>
          </div>
        </div>
      </div>
    </div>
    <div class="rules__yours">
      <CodeTabs :tabs="yaml" label="The rule" title="buggregator.yaml" note="or REST, or MCP" />
      <AppShot
        :wide="{ src: '/features/email/rules.webp', width: 1100, height: 560 }"
        :phone="{ src: '/features/email/rules-390.webp', width: 780, height: 1560 }"
        alt="The Rules tab of Buggregator with four SMTP rules and the last replies they gave"
        address="127.0.0.1:8000/smtp/rules"
      />
    </div>
  </div>
</template>

<style scoped>
.rules {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr) 340px;
  gap: 20px;
}

.rules__cases {
  display: grid;
  gap: 8px;
  align-content: start;
}

.rules__cases button {
  display: grid;
  gap: 2px;
  align-content: start;
  padding: 12px 14px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 10px;
  background: theme('colors.landing-surface');
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
  text-align: left;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.rules__cases span {
  font-size: 13.5px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
  overflow-wrap: anywhere;
}

.rules__cases button:hover {
  border-color: theme('colors.landing-border-hover');
  background: theme('colors.landing-elevated');
}

.rules__cases button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.rules__cases button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
}

.rules__cases button[aria-pressed="true"] span {
  color: #b8bec8;
}

.rules__outcome {
  display: grid;
  gap: 14px;
  align-content: start;
  min-width: 0;
  /* The longest outcome fits: another case does not move the page. */
  min-height: 443px;
}

.rules__outcome > div {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.rules__outcome h3 {
  padding: 13px 18px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.rules__result {
  padding: 14px 18px;
  background: theme('colors.code.bg');
  font-size: 12.5px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.rules__outcome p {
  padding: 13px 18px;
  font-size: 14.5px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.rules__kept {
  padding: 14px 18px 16px;
  font-size: 14.5px;
}

.rules__kept b {
  display: block;
  font-weight: 600;
}

.rules__kept small {
  font-size: 13.5px;
  color: theme('colors.on-dark.secondary');
}

.rules__tag {
  --icon-size: 14px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  margin-bottom: 8px;
  padding: 2px 7px;
  border: 1px solid rgba(251, 113, 133, 0.5);
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  white-space: nowrap;
  color: theme('colors.err.DEFAULT');
}

.rules__yours {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.45fr);
  gap: 20px;
  align-items: start;
  margin-top: 20px;
}

@media (max-width: 1279px) {
  .rules {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .rules__cases {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    grid-column: 1 / -1;
  }
}

@media (max-width: 899px) {
  .rules,
  .rules__yours {
    grid-template-columns: minmax(0, 1fr);
  }

  .rules__cases {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .rules__cases {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
