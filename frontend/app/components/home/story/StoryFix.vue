<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import HomeLink from '~/components/home/HomeLink.vue'
import { FEATURE_PAGES } from '~/data/features'

// What to change in the code once the story is clear.
const { t } = useI18n()
const CODE = `$http->post('/charges', $charge, headers: [
    'Idempotency-Key' => $order->id,
]);
// on a timeout: not failed, unknown
$order->markAs('payment_pending');
CheckCharge::dispatch($order)->delay(30);`
</script>

<template>
  <div class="moral">
    <div>
      <h3>{{ t('home.story.fix.title') }}</h3>
      <p>{{ t('home.story.fix.text') }}</p>
      <HomeLink :to="FEATURE_PAGES.mcp.to">{{ t('home.story.fix.mcp') }}</HomeLink>
    </div>
    <div class="cmd"><CodeSample :code="CODE" lang="php" /></div>
  </div>
</template>
