<script setup lang="ts">
import BrandNotFound from '~/components/brand/BrandNotFound.vue'

// The 404 page as a yard: the beetle of the big «0» has left its braces and
// walks about, runs from the pointer and can be caught, with a click or with
// «Catch it». The slot is the text of the page; it is never covered. The server
// renders the still «404»; the script comes after the page is ready.
const { t } = useI18n()

const yard = ref<HTMLElement | null>(null)
const caught = ref(0)
const isAlive = ref(false)
const SHELF = 10
const shelf = computed(() => Array.from({ length: Math.min(caught.value, SHELF) }, (_, i) => caught.value - i).reverse())
let game: { grab: () => void, stop: () => void } | undefined
let isGone = false

onMounted(() => onNuxtReady(async () => {
  const { runaway } = await import('~/shared/lib/brand/runaway.js')
  if (isGone || !yard.value) return
  isAlive.value = true
  game = runaway(yard.value, { onCatch: (count: number) => { caught.value = count } })
}))
onBeforeUnmount(() => {
  isGone = true
  game?.stop()
})
</script>

<template>
  <section ref="yard" class="nf">
    <div class="yard" aria-hidden="true" />
    <div class="nf-text">
      <BrandNotFound :is-empty="isAlive" />
      <slot />
    </div>
    <div class="jar">
      <button type="button" class="btn second small catch" :disabled="!isAlive" @click="game?.grab()">{{ t('notFound.catch') }}</button>
      <p role="status"><b>{{ caught }}</b> {{ t('notFound.caught') }}</p>
      <div class="row-of" aria-hidden="true">
        <img v-for="n in shelf" :key="n" src="/brand/logo-mark.svg" alt="" width="43" height="30">
      </div>
    </div>
  </section>
</template>

<style src="~/assets/css/brand-404.css"></style>

<style scoped>
/* Under the menu of the site, which lies over the page. */
.nf {
  min-height: calc(100svh - 64px) !important;
  margin-top: 64px;
}

.row-of {
  align-items: center;
  gap: 18px;
}

.row-of img {
  animation: drop 0.4s cubic-bezier(0.2, 1.5, 0.4, 1);
}
</style>
