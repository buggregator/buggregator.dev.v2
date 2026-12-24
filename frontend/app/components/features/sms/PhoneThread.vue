<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { PhoneOs } from '~/shared/lib/sms/phone'
import type { SmsFacts } from '~/shared/lib/sms/sms-facts'
import { bubblePieces } from '~/shared/lib/sms/sms-words'
import { EARLIER_SMS, SMS_SENDER } from '~/data/sms-demo'

// The third screen: the conversation with the sender. Links are drawn, not
// clickable: the text is the visitor's own.
const props = defineProps<{ os: PhoneOs, text: string, facts: SmsFacts }>()
const pieces = computed(() => bubblePieces(props.text, props.facts))
</script>

<template>
  <div class="thread" :class="`thread--${os}`">
    <div class="thread__top">
      <span class="thread__back" aria-hidden="true"><FeatureIcon name="chevron-right" /></span>
      <span class="ph-avatar" aria-hidden="true">{{ SMS_SENDER[0] }}</span>
      {{ SMS_SENDER }}
    </div>
    <div class="thread__messages">
      <div class="thread__day">Today 9:02</div>
      <div class="thread__bubble">{{ EARLIER_SMS }}</div>
      <div class="thread__day">Today 12:47</div>
      <div v-if="text" class="thread__bubble"><span v-for="(piece, i) in pieces" :key="i" :class="piece.mark && `thread__${piece.mark}`">{{ piece.text }}</span></div>
      <span v-if="os === 'android' && facts.code" class="thread__copy"><FeatureIcon name="copy" />Copy {{ facts.code.value }}</span>
    </div>
    <div class="thread__field" aria-hidden="true">{{ os === 'ios' ? 'Text message' : 'You can’t reply to this sender' }}</div>
  </div>
</template>

<style scoped>
.thread {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.thread__top {
  --avatar: 52px;

  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 2px 12px 10px;
  border-bottom: 1px solid var(--p-l);
  font-size: 14px;
  font-weight: 600;
}

.thread__back {
  --icon-size: 20px;

  position: absolute;
  top: 4px;
  left: 10px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--p-f);
  transform: rotate(180deg);
}

.thread__messages {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  gap: 6px;
  min-height: 0;
  padding: 12px 16px;
  overflow: hidden;
}

.thread__day {
  align-self: center;
  margin: 6px 0 4px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--p-s);
}

.thread__bubble {
  flex: none;
  align-self: flex-start;
  max-width: 78%;
  padding: 9px 14px;
  border-radius: 20px;
  background: var(--p-b);
  font-size: 16.5px;
  line-height: 1.32;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.thread__code,
.thread__link {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.thread__link {
  color: var(--p-a);
}

.thread__copy {
  display: inline-flex;
  gap: 7px;
  align-items: center;
  align-self: flex-start;
  padding: 7px 13px;
  border: 1px solid var(--p-s);
  border-radius: 10px;
  font-size: 14.5px;
  font-weight: 500;
}

.thread__field {
  display: flex;
  flex: none;
  align-items: center;
  height: 40px;
  margin: 6px 14px 30px;
  padding: 0 15px;
  border: 1px solid var(--p-l);
  border-radius: 20px;
  font-size: 16px;
  color: var(--p-s);
}

.thread--android .thread__top {
  --avatar: 38px;

  flex-direction: row;
  gap: 12px;
  padding: 8px 14px 8px 58px;
  border: 0;
  font-size: 18px;
  font-weight: 500;
}

.thread--android .thread__back {
  background: none;
}

.thread--android .thread__bubble {
  border-radius: 22px;
  font-size: 16px;
  line-height: 1.4;
}

.thread--android .thread__field {
  justify-content: center;
  border: 0;
  font-size: 14px;
}
</style>
