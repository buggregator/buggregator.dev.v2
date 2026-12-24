<script setup lang="ts">
import PhoneNote from '~/components/features/sms/PhoneNote.vue'
import { PHONES, PHONE_SYSTEMS, type NoteCuts } from '~/shared/lib/sms/phone'
import type { SmsFacts } from '~/shared/lib/sms/sms-facts'
import { visibleLength } from '~/shared/lib/sms/text-cut'

// Draws the short notification of both phones off screen, at its natural
// width, and reports how many characters each shows. Browser only: put it
// into <ClientOnly>.
const props = defineProps<{ text: string, facts: SmsFacts }>()
const emit = defineEmits<{ measured: [cuts: NoteCuts] }>()

const root = ref<HTMLElement | null>(null)

function measure() {
  if (!root.value) return
  const cuts: NoteCuts = {}
  for (const os of PHONE_SYSTEMS) {
    const text = root.value.querySelector(`[data-os="${os}"] .ph-text`)
    cuts[os] = (text && visibleLength(text)) ?? undefined
  }
  emit('measured', cuts)
}

// Only with the real font: the letters of a fallback have other widths.
onMounted(async () => {
  await document.fonts?.ready
  measure()
})
watch(() => props.text, () => nextTick(measure))
</script>

<template>
  <div ref="root" class="cut-probe" aria-hidden="true">
    <div v-for="os in PHONE_SYSTEMS" :key="os" class="ph-theme" :data-os="os" :style="{ width: `${PHONES[os].noteWidth}px` }">
      <PhoneNote :os="os" state="short" :text="text" :facts="facts" />
    </div>
  </div>
</template>

<style scoped>
/* No size of its own, so it never makes the page scroll. */
.cut-probe {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
}
</style>
