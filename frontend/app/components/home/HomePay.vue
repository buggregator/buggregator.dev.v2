<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import HomeHead from '~/components/home/HomeHead.vue'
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
  <section id="pay" class="sec soft" aria-labelledby="home-pay-title">
    <HomeHead id="home-pay-title" :title="t('home.pay.title')" />
    <div ref="stage" class="pay">
      <PayShop :state="state" :button-text="buttonText" @pay="onPay" />
      <PayFeed :events="events" @open="$emit('open', $event)" />
    </div>
    <div class="after" :class="{ 'is-on': isEnded }">
      <p>{{ t('home.pay.end') }}</p>
      <a class="btn" href="#story">{{ t('home.pay.cta') }}<FeatureIcon name="chevron-down" /></a>
    </div>
  </section>
</template>
