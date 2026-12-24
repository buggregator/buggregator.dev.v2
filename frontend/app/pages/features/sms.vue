<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import SmsCodeFirst from '~/components/features/sms/SmsCodeFirst.vue'
import SmsHero from '~/components/features/sms/SmsHero.vue'
import SmsInCode from '~/components/features/sms/SmsInCode.vue'
import SmsPartsDemo from '~/components/features/sms/SmsPartsDemo.vue'
import { SMS_PROVIDERS } from '~/data/sms-demo'

// Design #12089. The page's own ideas are the phone, the parts and the code.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('sms', {
  title: 'Test SMS on an iPhone and Android screen — Buggregator',
  description: 'Preview test SMS on phone screens, inspect message parts and retrieve one-time codes. Run a local gateway without sending messages.',
})

const steps: FeatureStep[] = [
  {
    title: 'Send your SMS to it',
    text: 'Replace the provider’s address in your dev settings. The payload stays the same.',
    code: {
      id: 'address',
      label: 'Address',
      lang: 'sh',
      code: `http://127.0.0.1:8000/sms            # the provider is recognised
http://127.0.0.1:8000/sms/twilio     # also checks the required fields`,
    },
  },
  { title: 'Open the SMS', text: 'It is on the screen as soon as your app sends it.' },
]
</script>

<template>
  <FeaturePage page="sms">
    <SmsHero />

    <FeatureSection
      title="One curly quote turns 1 SMS into 3"
      lead="Providers bill every part. A part holds 160 characters of the basic alphabet, and only 70 as soon as one character is outside it. Buggregator counts the parts and names the character."
    >
      <SmsPartsDemo />
    </FeatureSection>

    <FeatureSection
      title="Put the code first, and it stays in the notification"
      lead="A short notification shows two lines on an iPhone and one on Android. What comes later is cut off. Buggregator tells you whether the code is still visible."
    >
      <SmsCodeFirst />
    </FeatureSection>

    <FeatureSection
      title="In your code, and in your tests"
      lead="Change the address, keep the payload. A test can wait for the SMS and take the code from it."
    >
      <SmsInCode />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same SMS in Buggregator">
      <FeatureVideoBlock feature="sms">
        <AppShot
          :wide="{ src: '/features/sms-phones.webp', width: 1500, height: 880 }"
          :phone="{ src: '/features/sms-phones-390.webp', width: 780, height: 1560 }"
          alt="An SMS opened in Buggregator: the notification, the list of messages and the open message on an iPhone"
          address="127.0.0.1:8000/sms"
        />
      </FeatureVideoBlock>
      <h3 class="sms-feed-title">In the feed, the code, the parts and a missing field are visible without opening the SMS</h3>
      <AppShot
        :wide="{ src: '/features/sms-feed.webp', width: 1500, height: 823 }"
        :phone="{ src: '/features/sms-feed-390.webp', width: 780, height: 1560 }"
        alt="The SMS feed of Buggregator: seven messages with their code, number of parts, links and warnings"
        address="127.0.0.1:8000/sms"
      />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="SMS arrive on port 8000, next to the web UI."
      :ports="[8000]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/sms.html', label: 'SMS in the documentation' }"
    />

    <FeatureSection :title="`${SMS_PROVIDERS.length} providers, recognised by their payload`" class="sms-providers-section">
      <ul class="sms-providers">
        <li v-for="provider in SMS_PROVIDERS" :key="provider">{{ provider }}</li>
      </ul>
    </FeatureSection>

    <FeatureRelated
      :links="[
        { feature: 'email', text: 'Every email your app sends, with its HTML' },
        { feature: 'mcp', text: 'Your assistant and your scripts read the same SMS' },
        { feature: 'mock', text: 'Answers of an API that is not ready' },
        { feature: 'httpDumps', text: 'The whole request your app sent' },
      ]"
    />
  </FeaturePage>
</template>

<!-- Not an import in the script: that one is missing from the server's HTML. -->
<style src="~/components/features/sms/phone.css"></style>

<style scoped>
.sms-feed-title {
  margin: 42px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

/* The same ground as Setup above: one gap between them, not two. */
.sms-providers-section {
  padding-top: 0;
}

.sms-providers {
  margin: 0;
  padding: 0;
  columns: 4;
  font-size: 15px;
  line-height: 2.1;
  list-style: none;
  color: theme('colors.code.text');
}

@media (max-width: 899px) {
  .sms-providers {
    columns: 2;
  }
}
</style>
