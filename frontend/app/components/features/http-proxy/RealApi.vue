<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { SiteIconName } from '~/data/feature-icons'
import type { ApiState } from '~/shared/lib/proxy/payment-run'

// The real payment API at the end of the wire: called or not.
const props = defineProps<{
  state: ApiState
  // How long it took to answer, as text.
  answeredIn: string
  isHeld: boolean
}>()

const words = computed<{ icon: SiteIconName, title: string, text: string }>(() => {
  if (props.state === 'off') return { icon: 'blocked', title: 'Not called', text: 'The rule took the call. No test payment reached the API.' }
  if (props.state === 'answered') return { icon: 'check', title: 'Called once', text: `It answered 201 in ${props.answeredIn}` }
  return {
    icon: 'clock',
    title: props.state === 'waiting' ? 'Waiting for the call' : 'Working on it',
    text: props.isHeld ? 'The proxy holds the call for 3 s' : 'One call',
  }
})
</script>

<template>
  <div class="real-api">
    <b class="real-api__host">api.payments.example</b>
    <p class="real-api__about">Your sandbox, or production: the app keeps the real address.</p>
    <p class="real-api__now"><FeatureIcon :name="words.icon" /><span>{{ words.title }}<span>{{ words.text }}</span></span></p>
  </div>
</template>

<style scoped>
.real-api {
  display: flex;
  flex-direction: column;
  height: 224px;
  padding: 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-base');
}

.real-api__host {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
}

.real-api__about,
.real-api__now span span {
  font-size: 14px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.real-api__now {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  margin-top: auto;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
}

.real-api__now span span {
  display: block;
  font-weight: 400;
}

@media (max-width: 1023px) {
  .real-api {
    gap: 8px;
    height: auto;
  }

  .real-api__now {
    margin-top: 4px;
  }
}
</style>
