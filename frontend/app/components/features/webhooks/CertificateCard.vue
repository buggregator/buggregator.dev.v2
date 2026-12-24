<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import ServerLog from '~/components/features/webhooks/ServerLog.vue'
import type { Certificate } from '~/data/webhooks-demo'

// One address with its certificate, and what `verify_ssl` does to a call there.
const props = defineProps<{ certificate: Certificate }>()

const isChecked = ref(true)
const verdict = computed(() => (isChecked.value ? props.certificate.checked : props.certificate.unchecked))
const mark = computed(() => {
  if (!verdict.value.isDelivered) return { icon: 'times', color: 'var(--err)' } as const
  return verdict.value.isRisky ? { icon: 'alert', color: 'var(--warn)' } as const : { icon: 'check', color: 'var(--ok)' } as const
})
</script>

<template>
  <div class="cert-card" :class="{ 'cert-card--own': certificate.isSelfSigned }">
    <div class="cert-card__paper">
      <svg viewBox="0 0 60 60" fill="currentColor" aria-hidden="true">
        <path d="M22 36l-6 20 14-7 14 7-6-20z" opacity="0.75" />
        <circle cx="30" cy="23" r="20" />
        <g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="30" cy="23" r="14.5" stroke-width="1.6" opacity="0.8" />
          <path v-if="certificate.isSelfSigned" d="M30 14v11M30 31v.5" stroke-width="3.4" />
          <path v-else d="M23 23l5 5 9-10" stroke-width="3" />
        </g>
      </svg>
      <h3>{{ certificate.address }}<span>{{ certificate.issuer }}</span></h3>
    </div>
    <div class="cert-card__rule">
      <FeatureSwitch v-model="isChecked" class="cert-card__switch"><code>verify_ssl: <b>{{ isChecked }}</b></code></FeatureSwitch>
      <div class="cert-card__verdict" aria-live="polite">
        <FeatureIcon :name="mark.icon" :style="{ color: mark.color }" />
        <p>{{ verdict.title }}<span>{{ verdict.text }}</span></p>
      </div>
      <ServerLog v-if="verdict.log" class="cert-card__log" :lines="[{ level: 'WARN', text: verdict.log }]" />
    </div>
  </div>
</template>

<style scoped>
.cert-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

/* Paper: light on purpose. */
.cert-card__paper {
  display: grid;
  grid-template-columns: 60px minmax(0, 1fr);
  gap: 18px;
  align-items: center;
  padding: 16px 22px;
  background: #eef1ea;
}

.cert-card__paper svg { width: 60px; height: 60px; color: #1f3d36; }
.cert-card--own .cert-card__paper { background: #f3e9dc; }
.cert-card--own svg { color: #a8432a; }

.cert-card__paper h3 {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: #1d2321;
}

.cert-card__paper span {
  display: block;
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.5;
  color: #4c5450;
}

.cert-card__rule {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  align-items: flex-start;
  padding: 18px 24px 22px;
}

.cert-card__switch code {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
}

.cert-card__switch b {
  font-weight: 500;
  color: theme('colors.accent.hover');
}

.cert-card__verdict {
  --icon-size: 20px;

  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 10px;
  font-size: 15px;
  line-height: 1.5;
}

.cert-card__verdict span:not(.feature-icon) {
  display: block;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.cert-card__log {
  width: 100%;
  padding: 11px 14px;
  border: 1px solid theme('colors.code.border');
  border-radius: 10px;
  background: theme('colors.code.bg');
}

@media (max-width: 767px) {
  .cert-card__paper,
  .cert-card__rule {
    padding-right: 16px;
    padding-left: 16px;
  }
}
</style>
