<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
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
      <SiteLink :to="FEATURE_PAGES.mcp.to">{{ t('home.story.fix.mcp') }}</SiteLink>
    </div>
    <div class="cmd"><CodeSample :code="CODE" lang="php" /></div>
  </div>
</template>
