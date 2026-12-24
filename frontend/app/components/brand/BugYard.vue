<script setup lang="ts">
import BrandMark from '~/components/brand/BrandMark.vue'
import BrandNotFound from '~/components/brand/BrandNotFound.vue'
import BrandPlane from '~/components/brand/BrandPlane.vue'

// The 404 page as a yard: the beetle of the big «0» leaves its braces, walks
// about and runs from the pointer, which is a gun sight near it. A click, a tap
// or Enter shoots it down, and it is painted on the side of the aeroplane, as
// the marks under a cockpit: by fives, every tenth in orange. The slot is the
// text of the page; it is never covered. The server renders the still «404».
const { t } = useI18n()

const yard = ref<HTMLElement | null>(null)
const plane = ref<InstanceType<typeof BrandPlane> | null>(null)
const caught = ref(0) // shot down
const painted = ref(0) // of them already on the hull
const isAlive = ref(false)
const TEN = 10
// Two lines of ten: the one being filled and the one before it. A phone shows
// only the line with the last mark (`--now`).
const lines = computed(() => {
  const current = Math.floor(Math.max(0, painted.value - 1) / TEN) * TEN
  const from = Math.max(0, current - TEN)
  return [from, from + TEN].map(start => ({
    start,
    isNow: start === current,
    fives: [0, 5].map(five => Array.from({ length: 5 }, (_, i) => start + five + i + 1)),
  }))
})
let game: { hit: () => void, stop: () => void } | undefined
let isGone = false
// A shot at the beetle in its braces before the script is here: kept for it.
let isShotEarly = false
function shootEarly(event: PointerEvent) {
  const place = yard.value?.querySelector('.home-place')?.getBoundingClientRect()
  if (game || !place) return
  isShotEarly ||= event.clientX > place.left && event.clientX < place.right && event.clientY > place.top && event.clientY < place.bottom
}

onMounted(async () => {
  const { runaway } = await import('~/shared/lib/brand/runaway.js')
  if (isGone || !yard.value) return
  isAlive.value = true
  game = runaway(yard.value, {
    onHit: (count: number) => { caught.value = count },
    onLand: (count: number) => {
      painted.value = count
      plane.value?.shake(count % TEN === 0)
    },
  })
  if (isShotEarly) game.hit()
})
onBeforeUnmount(() => {
  isGone = true
  game?.stop()
})
</script>

<template>
  <section ref="yard" class="nf" @pointerdown="shootEarly">
    <div class="nf-text">
      <BrandNotFound :is-empty="isAlive" />
      <slot />
    </div>
    <BrandPlane ref="plane">
      <div class="marks" aria-hidden="true">
        <div v-for="line in lines" :key="line.start" class="marks__line" :class="{ 'marks__line--now': line.isNow }">
          <div v-for="five in line.fives" :key="five[0]" class="marks__five">
            <span v-for="n in five" :key="n" class="mark" :class="{ 'mark--fresh': n === painted, 'mark--next': n === painted + 1, 'mark--tenth': n % TEN === 0 }">
              <BrandMark v-if="n <= painted" />
              <svg v-else class="mark__place" viewBox="0 0 41.38 29"><path d="M1 7V1H7M34.4 1H40.4V7M40.4 22V28H34.4M7 28H1V22" /></svg>
              <template v-if="n === painted"><i class="mark__card"><BrandMark /></i><i class="mark__spray" /></template>
            </span>
          </div>
        </div>
      </div>
      <p class="tally" role="status"><b>{{ caught }}</b> {{ t('notFound.caught') }}</p>
    </BrandPlane>
    <div class="yard" aria-hidden="true" />
    <div class="yard yard-top" aria-hidden="true" />
    <button type="button" class="runner-button" :disabled="!isAlive" :aria-label="t('notFound.catch')" />
  </section>
</template>

<style src="~/assets/css/brand-404.css"></style>
