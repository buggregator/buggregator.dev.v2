<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import AppShot from '~/components/features/page/AppShot.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// One caught mail goes on to a real inbox, through the visitor's own server.
const LIMITS = [
  'Only addresses you allowed in the settings',
  'Only from your machine, unless you turn on login',
  'Exactly as caught, or with your address in To',
]

const RELAY: CodeTab[] = [{
  id: 'relay',
  label: 'buggregator.yaml',
  lang: 'yaml',
  code: `smtp_relay:
  host: smtp.gmail.com
  username: me@gmail.com
  password_file: /run/secrets/smtp_password
  allowed_recipients: ["me@gmail.com"]`,
}]
</script>

<template>
  <div class="send">
    <AppShot
      :wide="{ src: '/features/email/send.webp', width: 1100, height: 720 }"
      :phone="{ src: '/features/email/send-390.webp', width: 780, height: 1560 }"
      alt="The Send to inbox dialog of Buggregator: the addresses to send this one mail to"
      address="127.0.0.1:8000/smtp"
    />
    <div>
      <h3>How does it look in real Gmail? Send that one</h3>
      <p>Send to inbox passes a single mail on, through your own SMTP server, to the addresses you type. Anna never gets it.</p>
      <ul>
        <li v-for="limit in LIMITS" :key="limit"><FeatureIcon name="check" />{{ limit }}</li>
      </ul>
      <CodeTabs :tabs="RELAY" label="The outgoing server" />
    </div>
  </div>
</template>

<style scoped>
.send {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 44px;
  align-items: center;
  margin-top: 64px;
}

.send h3 {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.35;
}

.send p {
  margin-top: 10px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.send ul {
  display: grid;
  gap: 8px;
  margin: 16px 0 20px;
  padding: 0;
  font-size: 15px;
  list-style: none;
}

.send li {
  --icon-size: 18px;

  display: flex;
  gap: 10px;
  align-items: flex-start;
  line-height: 1.6;
}

.send li > :first-child {
  margin-top: 3px;
  color: theme('colors.ok.DEFAULT');
}

@media (max-width: 899px) {
  .send {
    grid-template-columns: minmax(0, 1fr);
    gap: 26px;
  }
}
</style>
