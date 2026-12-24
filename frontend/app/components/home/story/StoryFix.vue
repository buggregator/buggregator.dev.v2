<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { homeFeature } from '~/data/home-features'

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
  <div class="story-fix">
    <div>
      <h3>{{ t('home.story.fix.title') }}</h3>
      <p>{{ t('home.story.fix.text') }}</p>
      <NuxtLink :to="homeFeature('mcp').to" class="home-link"><FeatureIcon name="agent" />{{ t('home.story.fix.mcp') }}</NuxtLink>
    </div>
    <div class="home-code"><CodeSample :code="CODE" lang="php" /></div>
  </div>
</template>

<style scoped>
.story-fix {
  --icon-size: 20px;

  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 40px;
  align-items: center;
  margin-top: 56px;
  padding: 32px 40px;
  border: 1px solid var(--home-line);
  border-radius: 16px;
  background: var(--bg-elevated);
}

.story-fix h3 {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.01em;
}

.story-fix p {
  margin: 12px 0 10px;
  font-size: 17px;
  line-height: 1.6;
  color: #b4bac3;
}

@media (max-width: 1199px) {
  .story-fix {
    gap: 28px;
    padding: 28px;
  }
}

@media (max-width: 767px) {
  .story-fix {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 40px;
    padding: 22px 16px;
  }

  .story-fix h3 {
    font-size: 23px;
  }
}
</style>
