<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import PayFeed from '~/components/home/PayFeed.vue'
import PayShop from '~/components/home/PayShop.vue'
import type { StepId } from '~/data/home-story'

// The product in use, right under the hero: the visitor pays, the shop says
// «not charged», Buggregator shows what happened. A click on an event opens
// its step of the story below.
defineEmits<{ open: [step: StepId] }>()

const { t } = useI18n()
const { trackEvent } = useGtag()
const { events, state, isEnded, play, playOnce } = usePayRun()

const isWaiting = computed(() => state.value === 'waiting')
const buttonText = computed(() => t(`home.pay.${{ idle: 'button', waiting: 'waiting', failed: 'again' }[state.value]}`))

function onPay() {
  if (isWaiting.value) return
  trackEvent('cta_click', { cta_location: 'home_pay', cta_text: state.value === 'failed' ? 'play_again' : 'pay' })
  play()
}

const stage = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    playOnce()
  }, { threshold: 0.55 })
  if (stage.value) observer.observe(stage.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section id="pay" class="home-pay" aria-labelledby="home-pay-title">
    <div class="home-pay__stage">
      <div class="home-pay__head">
        <h2 id="home-pay-title">{{ t('home.pay.title') }}</h2>
        <button type="button" class="home-button home-pay__play" :aria-disabled="isWaiting" @click="onPay">{{ buttonText }}</button>
      </div>
      <div ref="stage" class="home-pay__columns">
        <PayShop :state="state" :button-text="buttonText" @pay="onPay" />
        <PayFeed :events="events" :is-ended="isEnded" @open="$emit('open', $event)">
          <p>{{ t('home.pay.end') }}</p>
          <a class="home-button" href="#story">{{ t('home.pay.cta') }}<FeatureIcon name="chevron-down" /></a>
        </PayFeed>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-pay {
  position: relative;
  z-index: 2;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px 64px;
  scroll-margin-top: 80px;
}

.home-pay__stage {
  padding: 0 18px 18px;
  border: 1px solid var(--border-default);
  border-radius: 16px;
  background: var(--bg-base);
  box-shadow: 0 -24px 80px rgba(0, 0, 0, 0.55), 0 30px 80px rgba(0, 0, 0, 0.4);
}

.home-pay__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 72px;
}

.home-pay__head h2 {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.home-pay__play {
  min-height: 38px;
}

.home-pay__columns {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 16px;
}

@media (max-width: 1199px) {
  .home-pay__columns {
    grid-template-columns: 280px minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .home-pay {
    padding: 0 8px 56px;
  }

  .home-pay__stage {
    padding: 0 10px 10px;
  }

  .home-pay__head {
    min-height: 0;
    padding: 14px 4px;
  }

  .home-pay__head h2 {
    font-size: 20px;
  }

  /* The shop has the same button right below. */
  .home-pay__play {
    display: none;
  }

  .home-pay__columns {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }
}
</style>
