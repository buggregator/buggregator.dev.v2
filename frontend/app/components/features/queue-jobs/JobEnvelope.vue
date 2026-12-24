<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { QUEUE_ICONS } from './queue-icons'
import type { QueueData } from './queue-run'

// What Sentry sends about a job, as the label of a closed envelope.
const props = defineProps<{ refund: QueueData['refund'] }>()

const label = [
  ['Class', 'App\\Jobs\\RefundPayment'],
  ['Queue', 'default, on database'],
  ['Message ID', props.refund.id],
  ['Sent by', '/admin/orders/{number}/refund'],
  ['Attempts', '3, two of them refused'],
  ['Ran', props.refund.attempts.map(a => `${a.ranMs} ms`).join(' · ')],
]
</script>

<template>
  <div class="envelope">
    <div class="envelope__flap" aria-hidden="true" />
    <dl><div v-for="[name, value] in label" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></div></dl>
    <p><FeatureIcon :svg="QUEUE_ICONS.lock" />Contents: not sent</p>
  </div>
</template>

<style scoped>
.envelope {
  position: relative;
  padding: 118px 30px 22px;
  overflow: hidden;
  border-radius: 6px;
  background: #e9dfcd;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.35);
  color: #2a2318;
}

.envelope__flap {
  position: absolute;
  inset: 0 0 auto;
  height: 100px;
  background: #dccfb8;
  clip-path: polygon(0 0, 100% 0, 50% 100%);
}

.envelope dl {
  margin: 0;
}

.envelope dl div {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr);
  padding: 6px 0;
  border-bottom: 1px solid #b9a888;
  font-size: 14px;
  line-height: 1.6;
}

.envelope dt {
  color: #5c4f38;
}

.envelope dd {
  margin: 0;
  font: 500 13px/22px "JetBrains Mono", monospace;
  overflow-wrap: anywhere;
}

.envelope p {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  margin-top: 16px;
  font-size: 14px;
  font-weight: 600;
  color: #7a2416;
}

@media (max-width: 767px) {
  .envelope {
    padding: 92px 16px 16px;
  }

  .envelope__flap {
    height: 78px;
  }

  .envelope dl div {
    grid-template-columns: 86px minmax(0, 1fr);
  }
}
</style>
