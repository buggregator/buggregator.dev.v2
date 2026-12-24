<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import EmailNothing from '~/components/features/email/EmailNothing.vue'
import type { DemoMail } from '~/data/email-demo'

// The files of a mail; the order brings its invoice, drawn as the PDF shows it.
defineProps<{ mail: DemoMail }>()

const INVOICE = [
  { what: '2 x Stoneware mug, clay red', eur: '28.00' },
  { what: '1 x Brass table lamp', eur: '42.00' },
  { what: '1 x Beeswax candle', eur: '10.00' },
  { what: 'Delivery', eur: '4.50' },
  { what: 'Total, EUR', eur: '84.50' },
]
</script>

<template>
  <EmailNothing v-if="!mail.files.length" title="No attachments" text="This mail carries only its text and HTML." />
  <div v-else class="email-files">
    <ul>
      <li v-for="file in mail.files" :key="file.name">
        <FeatureIcon :name="file.icon" />
        <div>{{ file.name }}<span>{{ file.about }}</span></div>
      </li>
    </ul>
    <div v-if="mail.id === 'order'" class="email-files__paper">
      <strong>Northwind</strong>
      <p class="email-files__invoice">Invoice NW-20418</p>
      24 December 2026<br>Anna, 8 Harbour Street, flat 3
      <dl>
        <div v-for="row in INVOICE" :key="row.what"><dt>{{ row.what }}</dt><dd>{{ row.eur }}</dd></div>
      </dl>
      Paid by card.
    </div>
    <p v-else class="email-files__invite">
      An invite. Buggregator shows it as a card above the mail, with the time in your time zone. The card is further down on this page.
    </p>
  </div>
</template>

<style scoped>
.email-files {
  display: grid;
  grid-template-columns: 268px minmax(0, 1fr);
  gap: 26px;
  align-content: start;
}

.email-files ul {
  display: grid;
  gap: 10px;
  align-content: start;
  margin: 0;
  padding: 0;
  list-style: none;
}

.email-files li {
  --icon-size: 20px;

  display: flex;
  gap: 12px;
  align-items: center;
  padding: 14px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 10px;
  background: theme('colors.landing-surface');
  font-size: 14.5px;
}

.email-files li > :first-child {
  color: theme('colors.accent.DEFAULT');
}

.email-files li span {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: theme('colors.on-dark.secondary');
}

.email-files__invite {
  max-width: 26em;
  font-size: 15px;
  color: theme('colors.on-dark.secondary');
}

.email-files__paper {
  justify-self: center;
  width: 372px;
  max-width: 100%;
  min-height: 526px;
  padding: 40px 36px;
  border-radius: 3px;
  background: #fff;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  font-family: Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #22302b;
}

.email-files__paper strong {
  font-family: Georgia, serif;
  font-size: 17px;
}

.email-files__invoice {
  margin: 14px 0;
  font-family: Georgia, serif;
  font-size: 25px;
  font-weight: 700;
  line-height: 1.2;
  color: #1f3d36;
}

.email-files__paper dl {
  margin: 24px 0;
}

.email-files__paper dl div {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 9px 0;
  border-bottom: 1px solid #e7dcc7;
}

.email-files__paper dl div:last-child {
  font-weight: 700;
}

@media (max-width: 767px) {
  .email-files {
    grid-template-columns: minmax(0, 1fr);
  }

  .email-files__paper {
    width: 340px;
    min-height: 0;
    padding: 28px 24px;
  }
}
</style>
