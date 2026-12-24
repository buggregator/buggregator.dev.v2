<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import { ASK, START } from './samples'
</script>

<template>
  <div class="in-code">
    <div>
      <h3>You start the app like this</h3>
      <CodeTabs :tabs="START" label="Start with OpenTelemetry" />
    </div>
    <div>
      <h3>Your script or assistant asks</h3>
      <CodeTabs :tabs="[ASK]" label="Read logs" />
    </div>
  </div>
</template>

<style scoped>
.in-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.in-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
