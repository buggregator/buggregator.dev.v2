<script setup lang="ts">
import BrandMark from '~/components/brand/BrandMark.vue'
import BrandNotFound from '~/components/brand/BrandNotFound.vue'
import BrandPlane from '~/components/brand/BrandPlane.vue'

// The 404 page as a yard: the beetle of the big «0» has left its braces and
// walks about, runs from the pointer and can be caught, with a click or with
// «Catch it». Each one caught is painted on the side of the aeroplane, as the
// marks under a cockpit: by fives, every tenth in orange. The slot is the text
// of the page; it is never covered. The server renders the still «404»; the
// script comes after the page is ready.
const { t } = useI18n()

const yard = ref<HTMLElement | null>(null)
const plane = ref<InstanceType<typeof BrandPlane> | null>(null)
const caught = ref(0)
const isAlive = ref(false)
const TEN = 10
// Two lines of ten: the one being filled and the one before it. A phone shows
// only the line with the last mark (`--now`).
const lines = computed(() => {
  const current = Math.floor(Math.max(0, caught.value - 1) / TEN) * TEN
  const from = Math.max(0, current - TEN)
  return [from, from + TEN].map(start => ({
    start,
    isNow: start === current,
    fives: [0, 5].map(five => Array.from({ length: 5 }, (_, i) => start + five + i + 1)),
  }))
})
let game: { grab: () => void, stop: () => void } | undefined
let isGone = false

onMounted(() => onNuxtReady(async () => {
  const { runaway } = await import('~/shared/lib/brand/runaway.js')
  if (isGone || !yard.value) return
  isAlive.value = true
  game = runaway(yard.value, {
    onCatch: (count: number) => {
      caught.value = count
      plane.value?.shake(count % TEN === 0)
    },
  })
}))
onBeforeUnmount(() => {
  isGone = true
  game?.stop()
})
</script>

<template>
  <section ref="yard" class="nf">
    <div class="nf-text">
      <BrandNotFound :is-empty="isAlive" />
      <slot />
    </div>
    <BrandPlane ref="plane">
      <div class="marks" aria-hidden="true">
        <div v-for="line in lines" :key="line.start" class="marks__line" :class="{ 'marks__line--now': line.isNow }">
          <div v-for="five in line.fives" :key="five[0]" class="marks__five">
            <span v-for="n in five" :key="n" class="mark" :class="{ 'mark--fresh': n === caught, 'mark--next': n === caught + 1, 'mark--tenth': n % TEN === 0 }">
              <BrandMark v-if="n <= caught" />
              <svg v-else class="mark__place" viewBox="0 0 41.38 29"><path d="M1 7V1H7M34.4 1H40.4V7M40.4 22V28H34.4M7 28H1V22" /></svg>
              <template v-if="n === caught"><i class="mark__card"><BrandMark /></i><i class="mark__spray" /></template>
            </span>
          </div>
        </div>
      </div>
      <div class="hatch">
        <p role="status"><b>{{ caught }}</b> {{ t('notFound.caught') }}</p>
        <button type="button" class="catch" :disabled="!isAlive" @click="game?.grab()"><i class="catch__lever" aria-hidden="true" />{{ t('notFound.catch') }}</button>
      </div>
    </BrandPlane>
    <div class="yard" aria-hidden="true" />
  </section>
</template>

<style src="~/assets/css/brand-404.css"></style>
