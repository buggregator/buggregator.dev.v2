<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import NoteCutProbe from '~/components/features/sms/NoteCutProbe.vue'
import SmsFactStrip from '~/components/features/sms/SmsFactStrip.vue'
import SmsPhones from '~/components/features/sms/SmsPhones.vue'
import SmsTry from '~/components/features/sms/SmsTry.vue'
import { useSmsPreview } from '~/components/features/sms/useSmsPreview'
import { SMS_SENDER } from '~/data/sms-demo'
import { factRows } from '~/shared/lib/sms/sms-words'

// The hero of /features/sms: any text, seen at once on the phone, and what
// it tells about itself.
const { sampleId, text, os, theme, state, cuts, facts, hasRecipient, pickSample, type } = useSmsPreview()
const rows = computed(() => factRows(facts.value, cuts.value, SMS_SENDER))
</script>

<template>
  <section class="sms-hero">
    <div class="sms-hero__wrap">
      <div class="sms-hero__grid">
        <FeatureIntro
          class="sms-hero__intro"
          feature="sms"
          title="See your SMS on a phone before a customer does"
          text="Your app sends the text to Buggregator instead of Twilio or Vonage. You see it on an iPhone and on Android, and no real message goes out."
        />
        <SmsPhones
          v-model:os="os"
          v-model:theme="theme"
          v-model:state="state"
          class="sms-hero__phones"
          :text="text"
          :facts="facts"
          :cuts="cuts"
        />
        <SmsTry class="sms-hero__try" :text="text" :sample-id="sampleId" @pick="pickSample" @type="type" />
      </div>
      <div aria-live="polite">
        <p v-if="!hasRecipient" class="sms-hero__problem">
          <FeatureIcon name="alert" /><span><b>Twilio would refuse this SMS.</b> The field <code>To</code> is missing.</span>
        </p>
        <p v-if="facts.unfilled.length" class="sms-hero__problem">
          <FeatureIcon name="alert" /><span><b>The template is not filled in.</b> The text still has <code>{{ facts.unfilled.join(', ') }}</code>.</span>
        </p>
      </div>
      <SmsFactStrip :rows="rows" />
      <ClientOnly><NoteCutProbe :text="text" :facts="facts" @measured="cuts = $event" /></ClientOnly>
    </div>
  </section>
</template>

<style scoped>
.sms-hero {
  padding: 108px 0 56px;
  background: radial-gradient(ellipse 50% 60% at 72% 20%, rgba(192, 132, 252, 0.07), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.sms-hero__wrap {
  position: relative;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.sms-hero__grid {
  display: grid;
  grid-template: "intro phones" auto "try phones" 1fr / minmax(0, 380px) minmax(0, 1fr);
  column-gap: 56px;
}

.sms-hero__intro { grid-area: intro; }
.sms-hero__phones { grid-area: phones; }

.sms-hero__try {
  grid-area: try;
  align-self: start;
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px solid theme('colors.landing-border');
}

.sms-hero__problem {
  --icon-size: 20px;

  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 16px;
  padding: 12px 16px;
  border: 1px solid rgba(251, 113, 133, 0.45);
  border-radius: 10px;
  background: rgba(251, 113, 133, 0.08);
  font-size: 14.5px;
}

.sms-hero__problem > :first-child {
  color: #fb7185;
}

.sms-hero__problem code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.93em;
  overflow-wrap: anywhere;
}

@media (max-width: 1279px) {
  .sms-hero__grid {
    grid-template: "intro try" auto "phones phones" auto / minmax(0, 1fr) minmax(0, 1fr);
    gap: 32px 40px;
  }

  .sms-hero__try {
    margin-top: 0;
    padding-top: 0;
    border-top: 0;
  }
}

@media (max-width: 767px) {
  .sms-hero {
    padding-top: 92px;
  }

  .sms-hero__wrap {
    padding: 0 16px;
  }

  .sms-hero__grid {
    grid-template: "intro" auto "phones" auto "try" auto / minmax(0, 1fr);
    gap: 24px;
  }
}
</style>
