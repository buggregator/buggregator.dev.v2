<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import { groupErrors, groupSummary, timeouts, TIMEOUTS_PER_MINUTE } from './fingerprint'

// The same 14 timeouts, grouped as the server does it: with the order number
// in the message, or in a tag.
const isTagged = ref(false)
const groups = computed(() => groupErrors(timeouts(!isTagged.value)))
const summary = computed(() => groupSummary(groups.value))

// A phone shows the first six of the fourteen (see the styles).
const SHOWN_ON_PHONE = 6

/** The message around the order number, which is marked. */
const parts = (message: string, order: string) => message.split(order) as [string, string]

const IN_MESSAGE = `throw new PaymentTimeout("No answer from payments for {$order->id} after 5.00 s");`
const IN_TAG = `\\Sentry\\configureScope(fn ($scope) => $scope->setTag('order', $order->id));

throw new PaymentTimeout('No answer from payments after 5.00 s');`
</script>

<template>
  <div class="groups">
    <div class="groups__head">
      <strong aria-live="polite">{{ summary }}</strong>
      <SegmentedButtons
        v-model="isTagged"
        class="groups__switch"
        :options="[{ value: false, label: 'Number in the message' }, { value: true, label: 'Number in a tag' }]"
        label="Order number"
      />
    </div>
    <div class="groups__body">
      <div v-if="isTagged" class="groups__card groups__card--one">
        <b>{{ groups[0]!.type }}</b>{{ groups[0]!.message }}
        <span class="groups__bars" aria-hidden="true"><i v-for="(count, i) in TIMEOUTS_PER_MINUTE" :key="i" :style="{ height: `${count * 33}%` }" /></span>
        <span class="groups__times"><span>12:26</span><span>14 timeouts in 6 minutes</span><span>12:32</span></span>
      </div>
      <template v-else>
        <div v-for="{ type, message, events } in groups" :key="message" class="groups__card">
          <b>{{ type }}</b>{{ parts(message, events[0]!.order)[0] }}<mark>{{ events[0]!.order }}</mark>{{ parts(message, events[0]!.order)[1] }}
        </div>
        <p class="groups__more">and {{ groups.length - SHOWN_ON_PHONE }} more</p>
      </template>
    </div>
    <div class="groups__code"><CodeSample :key="String(isTagged)" :code="isTagged ? IN_TAG : IN_MESSAGE" lang="php" /></div>
  </div>
</template>

<style scoped>
.groups {
  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.groups__head {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.groups__head strong {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.6;
}

.groups__body {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  align-content: start;
  min-height: 266px;
}

.groups__card {
  padding: 9px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.45;
  color: var(--text-2);
}

.groups__card b {
  display: block;
  font-weight: 500;
  color: var(--text);
}

.groups__card mark {
  padding: 0 2px;
  border-radius: 3px;
  background: var(--warn-bg);
  color: var(--warn);
}

.groups__card--one {
  grid-column: 1 / -1;
  padding: 18px 20px;
  font-size: 14px;
}

.groups__card--one b {
  font-size: 16px;
}

.groups__bars {
  display: flex;
  gap: 6px;
  align-items: flex-end;
  height: 88px;
  margin-top: 20px;
}

.groups__bars i {
  flex: 1;
  max-width: 56px;
  border-radius: 3px 3px 0 0;
  background: var(--err);
}

.groups__times {
  display: flex;
  justify-content: space-between;
  max-width: 428px;
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--text-3);
}

.groups__more {
  display: none;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-3);
}

.groups__code {
  min-height: 102px;
  margin-top: 16px;
  border: 1px solid theme('colors.code.border');
  border-radius: 10px;
  background: theme('colors.code.bg');
}

@media (max-width: 1099px) {
  .groups__body {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 639px) {
  .groups {
    padding: 16px;
  }

  .groups__switch {
    width: 100%;
  }

  .groups__switch :deep(button) {
    flex: 1;
    padding: 0 8px;
  }

  .groups__body {
    gap: 8px;
  }

  .groups__card {
    padding: 8px 10px;
    font-size: 12px;
  }

  .groups__card:nth-of-type(n + 7) {
    display: none;
  }

  .groups__more {
    display: block;
  }

  .groups__bars {
    gap: 3px;
  }
}
</style>
