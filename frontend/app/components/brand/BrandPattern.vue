<script setup lang="ts">
// A pattern of the brand book behind a block: public/brand/<name>.svg and
// <name>-phone.svg (scripts/brand/patterns.ts), centred on the page. The
// picture is still; with `isAlive` the beetles near the orange one can be
// clicked. For that the drawing goes into the page, after the page is loaded
// and only when the block comes near, so the first screen pays nothing for it.
// `isWideOnly`: a phone shows none and loads none. `isFading`: ends softly.
const props = defineProps<{ name: string, isAlive?: boolean, away?: 'left' | 'right' | '', isEager?: boolean, isWideOnly?: boolean, isFading?: boolean }>()

const PHONE = '(max-width: 760px)'
const box = ref<HTMLElement | null>(null)
const drawing = ref('')
let stop: (() => void) | undefined
let phone: MediaQueryList | undefined
let turn = 0

// The picture of a first screen is its largest part: asked for in the head.
if (props.isEager) {
  const preload = (file: string, media: string) => ({ rel: 'preload', as: 'image', type: 'image/svg+xml', href: `/brand/${file}.svg`, media, fetchpriority: 'high' } as const)
  useHead({ link: props.isWideOnly ? [preload(props.name, '(min-width: 761px)')] : [preload(props.name, '(min-width: 761px)'), preload(`${props.name}-phone`, PHONE)] })
}

async function wake() {
  const mine = ++turn
  stop?.()
  stop = undefined
  const isPhone = phone!.matches
  if (isPhone && props.isWideOnly) {
    drawing.value = ''
    return
  }
  const [svg, { beetles }] = await Promise.all([
    $fetch<string>(`/brand/${props.name}${isPhone ? '-phone' : ''}.svg`, { responseType: 'text' }),
    import('~/shared/lib/brand/beetles.js'),
  ])
  // The width has crossed the line meanwhile, or the page is gone: a newer call draws.
  if (mine !== turn) return
  drawing.value = svg
  await nextTick()
  if (mine !== turn) return
  const el = box.value?.querySelector('svg')
  if (el) stop = beetles(el, { away: isPhone ? 'bottom' : props.away ?? 'left' })
}

const isOnScreen = useOnScreen(box)
const { start } = useSeenOnce(box, () => {
  phone?.addEventListener('change', wake)
  wake()
}, { rootMargin: '200px', isManual: true })
onMounted(() => {
  if (!props.isAlive) return
  phone = window.matchMedia(PHONE)
  onNuxtReady(start)
})
onBeforeUnmount(() => {
  turn++
  phone?.removeEventListener('change', wake)
  stop?.()
})
</script>

<template>
  <div ref="box" class="pattern" :class="{ 'pattern--wide': isWideOnly, 'pattern--fading': isFading, 'is-away': !isOnScreen }" aria-hidden="true">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-if="drawing" class="pattern__live" v-html="drawing" />
    <!-- `#still`: a picture that moves by itself, without its movement. -->
    <picture v-else>
      <source v-if="!isWideOnly" :media="`${PHONE} and (prefers-reduced-motion: reduce)`" :srcset="`/brand/${name}-phone.svg#still`">
      <source v-if="!isWideOnly" :media="PHONE" :srcset="`/brand/${name}-phone.svg`">
      <source media="(prefers-reduced-motion: reduce)" :srcset="`/brand/${name}.svg#still`">
      <img :src="`/brand/${name}.svg`" alt="" :loading="isEager ? 'eager' : 'lazy'" :decoding="isEager ? 'auto' : 'async'" :fetchpriority="isEager ? 'high' : 'low'">
    </picture>
  </div>
</template>

<style scoped>
.pattern {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.pattern img,
.pattern__live :deep(svg) {
  position: absolute;
  top: 0;
  left: 50%;
  width: auto;
  max-width: none;
  height: auto;
  transform: translateX(-50%);
}

.pattern--fading img,
.pattern--fading .pattern__live :deep(svg) {
  mask-image: linear-gradient(#000 62%, transparent);
}

/* The pictures are 2560 wide: past that their sides fade, they never end in a line. */
@media (min-width: 2561px) {
  .pattern img,
  .pattern__live :deep(svg) {
    mask-image: linear-gradient(90deg, transparent, #000 240px calc(100% - 240px), transparent);
  }
}

@media (max-width: 760px) {
  .pattern--wide {
    display: none;
  }
}
</style>
