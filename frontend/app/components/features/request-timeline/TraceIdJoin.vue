<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import TimeLanes from './TimeLanes.vue'
import { PAYMENT_END_MS, paymentLanes, paymentNote, type Sent } from './payment'
import { TRACE_ID_SAMPLES } from './samples'

// The failed payment: the log and the mail take their place on the scale once
// they carry the trace id. A switch turned on shows the code that does it.
const SWITCHES: Array<{ id: keyof Sent, label: string }> = [{ id: 'monolog', label: 'Monolog' }, { id: 'mail', label: 'Mail' }]

const sent = reactive<Sent>({ monolog: false, mail: false })
const lanes = computed(() => paymentLanes(sent))
const samples = ref<InstanceType<typeof CodeTabs> | null>(null)

function toggle(id: keyof Sent, isOn: boolean) {
  sent[id] = isOn
  if (isOn) samples.value?.open(id)
}
</script>

<template>
  <div class="join">
    <div class="join__request">
      <div class="join__head">
        <h3>POST /api/checkout</h3>
        <div class="join__switches">
          <FeatureSwitch v-for="{ id, label } in SWITCHES" :key="id" class="join__switch" :model-value="sent[id]" @update:model-value="toggle(id, $event)">{{ label }}</FeatureSwitch>
        </div>
      </div>
      <TimeLanes class="join__lanes" :lanes="lanes" :end-ms="PAYMENT_END_MS" />
      <p class="join__note" aria-live="polite">{{ paymentNote(sent) }}</p>
    </div>
    <div>
      <CodeTabs ref="samples" :tabs="TRACE_ID_SAMPLES" label="Add the trace id" />
      <p class="join__limit">Ray and VarDumper dumps carry no trace id and stay out.</p>
    </div>
  </div>
</template>

<style scoped>
.join {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 432px;
  gap: 24px;
  align-items: start;
}

.join > * {
  min-width: 0;
}

.join__request {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-window);
}

.join__head {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.join__head h3 {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.6;
}

.join__switches {
  display: flex;
  gap: 8px;
}

.join__switches .join__switch {
  border-color: var(--line-strong);
  background: var(--surface);
  font-size: 14px;
}

.join__switches .join__switch:hover {
  background: var(--surface-2);
}

.join__switches .join__switch[aria-checked="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: var(--info-bg);
}

.join__lanes {
  --lane-height: 30px;

  padding: 14px 18px 16px;
}

.join__note {
  min-height: 62px;
  padding: 0 18px 16px;
  font-size: 14.5px;
  line-height: 1.5;
  color: var(--text-2);
}

.join__limit {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (min-width: 768px) {
  .join__switches .join__switch {
    min-height: 36px;
  }
}

@media (max-width: 999px) {
  .join {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 639px) {
  .join__note {
    min-height: 82px;
  }

  .join__switches {
    width: 100%;
  }

  .join__switches .join__switch {
    flex: 1;
    justify-content: center;
  }
}
</style>
