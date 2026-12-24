import { FIRST_SAMPLE_CUTS, SMS_SAMPLES, type SmsSampleId } from '~/data/sms-demo'
import type { NoteCuts, NotificationState, PhoneOs, PhoneTheme } from '~/shared/lib/sms/phone'
import { smsFacts } from '~/shared/lib/sms/sms-facts'

/**
 * The SMS the visitor looks at on /features/sms and how the phone shows it.
 * Owns: the text (a sample or their own), the phone's switches and the
 * measured cuts of the notification. The cuts come from NoteCutProbe.
 */
export function useSmsPreview() {
  const sampleId = ref<SmsSampleId | null>('code')
  const text = ref(SMS_SAMPLES[0]!.text)
  const os = ref<PhoneOs>('ios')
  const theme = ref<PhoneTheme>('dark')
  const state = ref<NotificationState>('short')
  const cuts = ref<NoteCuts>(FIRST_SAMPLE_CUTS)

  const facts = computed(() => smsFacts(text.value))
  // Typing keeps the recipient: only the sample has none.
  const hasRecipient = computed(() => !SMS_SAMPLES.find(s => s.id === sampleId.value)?.noRecipient)

  function pickSample(id: SmsSampleId) {
    sampleId.value = id
    text.value = SMS_SAMPLES.find(s => s.id === id)!.text
  }

  function type(value: string) {
    sampleId.value = null
    text.value = value
  }

  return { sampleId, text, os, theme, state, cuts, facts, hasRecipient, pickSample, type }
}
