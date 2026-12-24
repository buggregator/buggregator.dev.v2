<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { outlineIcon, SITE_ICONS, type SiteIconName } from '~/data/feature-icons'

// Four signals of one request on a line of time: two say «not paid», two «paid».
const TIMES = outlineIcon('M18 6l-12 12', 'M6 6l12 12')

type Signal = { at: string, icon: SiteIconName, name: string, text: string, isPaid: boolean, isCode?: boolean }

const SIGNALS: Signal[] = [
  { at: '12:32:09.173', icon: 'sentry', name: 'Error', text: 'App\\Payment\\PaymentTimeout\nNo answer from payments after 5.00 s', isPaid: false, isCode: true },
  { at: '12:32:09.528', icon: 'smtp', name: 'Mail to Anna', text: 'Your payment of 84.50 EUR did not go through. You have not been charged.', isPaid: false },
  { at: '12:32:10.381', icon: 'logs', name: 'Log of payments', text: 'Payment captured for NW-20418: 84.50 EUR, provider answered in 6.17 s', isPaid: true, isCode: true },
  { at: '12:34:55', icon: 'sentry', name: 'Feedback from Anna', text: 'The page says the payment failed, but my bank shows 84.50 EUR.', isPaid: true },
]
</script>

<template>
  <div>
    <ol class="signals">
      <li v-for="signal in SIGNALS" :key="signal.at">
        <time>{{ signal.at }}</time>
        <article>
          <h3><FeatureIcon :name="signal.icon" />{{ signal.name }}</h3>
          <p class="signals__text" :class="{ 'signals__text--code': signal.isCode }">{{ signal.text }}</p>
          <p class="signals__verdict" :class="{ 'signals__verdict--paid': signal.isPaid }">
            <FeatureIcon :svg="signal.isPaid ? SITE_ICONS.check : TIMES" />{{ signal.isPaid ? 'Paid' : 'Not paid' }}
          </p>
        </article>
      </li>
    </ol>
    <p class="signals-note">
      Payments answered 1.2 seconds after checkout had given up. The four carry one trace id, <code>7c1e…9a64</code>, so
      one click leads from the error to the request with everything in it.
    </p>
  </div>
</template>

<style scoped>
.signals {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin: 36px 0 0;
  padding: 0;
  list-style: none;
}

/* The line of time and a dot for each signal. */
.signals::before {
  position: absolute;
  top: 34px;
  right: 0;
  left: 0;
  border-top: 2px solid theme('colors.landing-border-hover');
  content: "";
}

.signals li {
  position: relative;
  display: flex;
  padding-top: 52px;
}

.signals li::before {
  position: absolute;
  top: 28px;
  left: 0;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
  box-shadow: 0 0 0 5px var(--section-ground);
  content: "";
}

.signals time {
  position: absolute;
  top: 0;
  left: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  color: theme('colors.code.text');
}

.signals article {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  padding: 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.signals h3 {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  align-items: center;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
  color: theme('colors.on-dark.secondary');
}

.signals__text {
  flex: 1;
  font-size: 16px;
  line-height: 1.45;
  white-space: pre-line;
}

.signals__text--code {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.55;
}

.signals__verdict {
  --icon-size: 20px;

  display: flex;
  gap: 7px;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.6;
  color: theme('colors.err.DEFAULT');
}

.signals__verdict--paid {
  color: theme('colors.ok.DEFAULT');
}

.signals-note {
  max-width: 46em;
  margin-top: 26px;
  font-size: 17px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.signals-note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text);
}

@media (max-width: 1099px) {
  .signals {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px 20px;
  }

  .signals::before {
    display: none;
  }
}

@media (max-width: 639px) {
  .signals {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
    padding-left: 22px;
  }

  .signals::before {
    top: 10px;
    right: auto;
    bottom: 20px;
    left: 5px;
    display: block;
    border-top: 0;
    border-left: 2px solid theme('colors.landing-border-hover');
  }

  .signals li {
    padding-top: 30px;
  }

  .signals li::before {
    top: 4px;
    left: -22px;
    width: 12px;
    height: 12px;
    box-shadow: none;
  }
}
</style>
