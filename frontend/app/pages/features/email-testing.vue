<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeaturePage from '~/components/features/page/FeaturePage.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import EmailHero from '~/components/features/email/EmailHero.vue'
import EmailInCode from '~/components/features/email/EmailInCode.vue'
import EmailVersions from '~/components/features/email/EmailVersions.vue'
import GmailClip from '~/components/features/email/GmailClip.vue'
import SendToInbox from '~/components/features/email/SendToInbox.vue'
import SmtpRules from '~/components/features/email/SmtpRules.vue'
import mailSource from '~/data/mocks/email-feature.json'
import { demoMails } from '~/data/email-demo'

// Design #12113. The page's own ideas: the inbox, the 102 KB cut, a mail
// server that says no, one mail in four versions.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('email', {
  title: 'Local SMTP Server for Email Testing — Buggregator',
  description: 'Catch test emails locally. Preview messages on desktop and mobile, simulate SMTP failures, read codes in tests. Replaces Mailhog, Mailtrap and MailCatcher.',
})

const mails = demoMails(mailSource)
const delivery = mails.find(m => m.id === 'slot')!

const steps: FeatureStep[] = [
  {
    title: 'Send your mail to it',
    text: 'Host and port. No account and no TLS.',
    code: {
      id: 'env',
      label: '.env',
      lang: 'env',
      code: `# .env
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025`,
    },
  },
  { title: 'Send a mail', text: 'It is on the screen as soon as your app sends it.' },
]
</script>

<template>
  <FeaturePage page="email" class="email-page">
    <EmailHero :mails="mails" />

    <FeatureSection
      title="At 102 KB, Gmail hides the rest of your mail"
      lead="Gmail shows the first 102 KB of the HTML and puts the rest behind a link. The unsubscribe link sits at the very end, so it goes first. Add products to this newsletter and see when it happens."
    >
      <GmailClip :newsletter="mailSource.newsletter" />
    </FeatureSection>

    <FeatureSection
      title="Make the mail server say no"
      lead="In development every mail goes through, so nobody sees what your code does when one does not. Pick a failure. This is the real conversation between Python’s smtplib and Buggregator 2.23.0."
    >
      <SmtpRules />
    </FeatureSection>

    <FeatureSection
      title="One mail, four versions"
      lead="The delivery mail carries a text for old clients, a short note for the Apple Watch, the HTML and an invite. Each mail client picks what it can show. Buggregator shows them all, side by side in tabs."
    >
      <EmailVersions :mail="delivery" />
    </FeatureSection>

    <FeatureSection
      title="In your code, and in your tests"
      lead="Two settings catch the mail. Two calls bring it back into the test, with the code or the link already taken out."
    >
      <EmailInCode />
    </FeatureSection>

    <FeatureSection id="screen" tone="blue" title="The same mail in Buggregator">
      <FeatureVideoBlock feature="email">
        <AppShot
          :wide="{ src: '/features/email/mail.webp', width: 1440, height: 900 }"
          :phone="{ src: '/features/email/mail-390.webp', width: 780, height: 1560 }"
          alt="The order mail opened in Buggregator: recipients, attachments and the HTML preview for desktop, tablet and mobile"
          address="127.0.0.1:8000/smtp"
        />
      </FeatureVideoBlock>
      <SendToInbox />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Mail arrives on port 1025, the web UI is on port 8000."
      :ports="[8000, 1025]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/smtp.html', label: 'Email testing in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'sms', text: 'The same for text messages, on two phones' },
        { feature: 'mcp', text: 'Your assistant and your scripts read the same mail' },
        { feature: 'htmlPages', text: 'Send any HTML page and look at it' },
        { feature: 'mock', text: 'Answers of an API that is not ready' },
      ]"
    />
  </FeaturePage>
</template>

<style scoped>
.email-page {
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}
</style>
