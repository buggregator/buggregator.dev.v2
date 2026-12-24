<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
</script>

<template>
  <!-- Step 6: the assistant of the shop repeats what the order says. -->
  <HomeWindow class="pane" address="gpt-4o-mini">
    <template #name>$0.0000927</template>
    <div class="in">
      <div class="row"><span class="tag">2 calls</span><span class="tag">418 / 50 tokens</span></div>
      <div class="talk">
        <p class="me">Did you take my money for order NW-20418? The mail says the payment failed.</p>
        <div class="tool"><span class="k">get_order</span> {"id": "NW-20418"}<br>{"total": "84.50 EUR", "status": <mark>"payment_failed"</mark>}</div>
        <p>No. The payment for NW-20418 failed, so nothing was charged. You can pay again with the link in the mail.</p>
      </div>
    </div>
  </HomeWindow>
</template>
