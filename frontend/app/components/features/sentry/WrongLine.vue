<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import CodeLines from './CodeLines.vue'
import { AS_IT_WAS, FIXED } from './checkout-story'

// The line that threw and the one above it that is wrong, then the fix.
const isFixed = ref(false)
</script>

<template>
  <div>
    <div class="wrong-line__head">
      <p>src/Payment/PaymentClient.php</p>
      <SegmentedButtons v-model="isFixed" class="wrong-line__switch" :options="[{ value: false, label: 'As it was' }, { value: true, label: 'Fixed' }]" label="Code" />
    </div>
    <CodeLines class="wrong-line__code" size="large" :lines="isFixed ? FIXED : AS_IT_WAS" label="Code of PaymentClient.php" />
  </div>
</template>

<style scoped>
.wrong-line__head {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.wrong-line__head p {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  color: theme('colors.code.text');
}

.wrong-line__code {
  border: 1px solid var(--line);
  border-radius: 12px;
}

@media (max-width: 639px) {
  .wrong-line__switch {
    width: 100%;
  }

  .wrong-line__switch :deep(button) {
    flex: 1;
    padding: 0 8px;
  }
}
</style>
