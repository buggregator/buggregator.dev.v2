<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import PayCrawler, { type Point } from '~/components/home/PayCrawler.vue'
import PayFeed from '~/components/home/PayFeed.vue'
import PayShop from '~/components/home/PayShop.vue'
import type { PayEvent, StepId } from '~/data/home-story'

// The product in use, right under the hero: the visitor pays, the shop says
// «not charged», Buggregator shows what happened. A click on an event opens
// its step of the story below.
defineEmits<{ open: [step: StepId] }>()

const { t } = useI18n()
const { trackEvent } = useGtag()
const stage = ref<HTMLElement | null>(null)
const { events, state, isEnded, play, playOnce } = usePayRun(send)

// Beetles that carry the events: from «Pay» to the top of the feed; on a phone
// from the bottom of the shop down to it.
type Walk = { id: string, from: Point, to: Point, isHot?: boolean }
const walks = ref<Walk[]>([])
function send(event: PayEvent) {
  const box = stage.value?.getBoundingClientRect()
  const [shop, button, feed] = ['.shop', '.buy', '.events'].map(s => stage.value?.querySelector(s)?.getBoundingClientRect())
  if (!box || !shop || !button || !feed) return
  const isDown = feed.top > shop.bottom
  const from = isDown ? { x: button.left + button.width / 2, y: shop.bottom - 20 } : { x: button.right, y: button.top + 10 }
  const to = isDown ? { x: feed.left + 20, y: feed.top } : { x: feed.left - 200, y: feed.top + 14 }
  const inside = ({ x, y }: Point) => ({ x: x - box.left, y: y - box.top })
  walks.value.push({ id: event.id, from: inside(from), to: inside(to), isHot: event.isAnswer })
}
const arrive = (id: string) => { walks.value = walks.value.filter(w => w.id !== id) }

const isWaiting = computed(() => state.value === 'waiting')
const buttonText = computed(() => t(`home.pay.${{ idle: 'button', waiting: 'waiting', failed: 'again' }[state.value]}`))

function onPay() {
  if (isWaiting.value) return
  trackEvent('cta_click', { cta_location: 'home_pay', cta_text: state.value === 'failed' ? 'play_again' : 'pay' })
  play()
}

useSeenOnce(stage, playOnce, { threshold: 0.55 })
</script>

<template>
  <section id="pay" class="sec soft" aria-labelledby="home-pay-title">
    <HomeHead id="home-pay-title" :title="t('home.pay.title')" />
    <div ref="stage" class="pay">
      <PayShop :state="state" :button-text="buttonText" @pay="onPay" />
      <PayFeed :events="events" @open="$emit('open', $event)" />
      <PayCrawler v-for="w in walks" :key="w.id" :from="w.from" :to="w.to" :is-hot="w.isHot" @done="arrive(w.id)" />
    </div>
    <div class="after" :class="{ 'is-on': isEnded }">
      <p>{{ t('home.pay.end') }}</p>
      <a class="btn" href="#story">{{ t('home.pay.cta') }}<FeatureIcon name="chevron-down" /></a>
    </div>
  </section>
</template>
