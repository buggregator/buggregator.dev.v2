<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'
import { PAY_WALK_MS } from '~/data/home-story'

// An event on its way from the shop to the feed: walks once and is gone.
export type Point = { x: number, y: number }
const props = defineProps<{ from: Point, to: Point, isHot?: boolean }>()
const emit = defineEmits<{ done: [] }>()

const el = ref<HTMLElement | null>(null)
onMounted(() => {
  const { from, to } = props
  const turn = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI + 90
  const at = (share: number, scale = 1) =>
    `translate(${from.x + (to.x - from.x) * share}px, ${from.y + (to.y - from.y) * share}px) rotate(${turn}deg) scale(${scale})`
  const walk = el.value!.animate([
    { transform: at(0, 0.3), opacity: 0 },
    { transform: at(0.15), opacity: 1, offset: 0.15 },
    { transform: at(1), opacity: 1, offset: 0.9 },
    { transform: at(1, 0.4), opacity: 0 },
  ], { duration: PAY_WALK_MS, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'both' })
  walk.onfinish = () => emit('done')
})
</script>

<template>
  <span ref="el" class="crawler" :class="{ 'is-hot': isHot }" aria-hidden="true"><BrandBug /></span>
</template>

<style scoped>
.crawler {
  --bug: var(--blue-400);
  --bug-paper: var(--bg-soft);
}

.crawler.is-hot {
  --bug: var(--accent);
}
</style>
