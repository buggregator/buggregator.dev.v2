import type { Ref } from 'vue'
import { wholeOrderColumns } from '~/shared/lib/http-dumps/body-text'

/**
 * Keeps the order number on one line in a text field with a monospaced font
 * that breaks its lines at any character. Gives the style for the field: the
 * length of a line in `ch` and the px its borders and scrollbar take; nothing
 * before the page is mounted. Owns only the measuring.
 */
export function useWholeOrderLines(field: Ref<HTMLTextAreaElement | null>, text: Ref<string>) {
  const widest = ref(0)
  const edges = ref(0)
  const lineStyle = computed(() => (widest.value > 0
    ? { '--columns': wholeOrderColumns(text.value, widest.value), '--edges': `${edges.value}px` }
    : undefined))
  let observer: ResizeObserver | null = null

  function measure() {
    const el = field.value
    const context = document.createElement('canvas').getContext('2d')
    if (!el || !context) return
    const { fontSize, fontFamily, paddingLeft } = getComputedStyle(el)
    // Not the shorthand `font`: it is empty next to `font-variant-ligatures`.
    context.font = `${fontSize} ${fontFamily}`
    const charWidth = context.measureText('0'.repeat(100)).width / 100
    edges.value = el.offsetWidth - el.clientWidth
    // The right padding is what we set: count with the left one on both sides.
    widest.value = Math.floor((el.clientWidth - 2 * Number.parseFloat(paddingLeft)) / charWidth)
  }

  // A longer text may bring a scrollbar, which no resize tells.
  watch(text, measure, { flush: 'post' })

  onMounted(() => {
    observer = new ResizeObserver(measure)
    // The border box: the width of the content is the one we set.
    if (field.value) observer.observe(field.value, { box: 'border-box' })
    document.fonts.ready.then(measure)
  })
  onBeforeUnmount(() => observer?.disconnect())

  return lineStyle
}
