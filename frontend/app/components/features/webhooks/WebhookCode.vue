<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import { CONFIG_TABS, SCRIPT_TABS } from '~/data/webhooks-code'
</script>

<template>
  <div class="hook-code">
    <div>
      <h3>Buggregator calls</h3>
      <CodeTabs :tabs="CONFIG_TABS" label="Configuration" />
      <p class="hook-code__note">Read at start: restart Buggregator after a change. The switch of the n8n workflow must be on.</p>
    </div>
    <div>
      <h3>Your script answers</h3>
      <CodeTabs :tabs="SCRIPT_TABS" label="Receiver" />
      <p class="hook-code__output"><span>It prints</span>shop: No answer from payments after 5.00 s</p>
    </div>
  </div>
</template>

<style scoped>
.hook-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.hook-code h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.hook-code__note {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.hook-code__output {
  margin-top: 12px;
  padding: 12px 16px;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.hook-code__output span {
  display: block;
  margin-bottom: 4px;
  font-family: "DM Sans", sans-serif;
  font-size: 12px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .hook-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
