<script setup lang="ts">
import { PHONE_ICONS } from '~/components/features/sms/phone-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import PhoneFrame from '~/components/features/sms/PhoneFrame.vue'
import PhoneList from '~/components/features/sms/PhoneList.vue'
import PhoneThread from '~/components/features/sms/PhoneThread.vue'
import PhoneWall from '~/components/features/sms/PhoneWall.vue'
import SmsVerdict from '~/components/features/sms/SmsVerdict.vue'
import { PHONES, PHONE_SYSTEMS, type NoteCuts, type NotificationState, type PhoneOs, type PhoneTheme } from '~/shared/lib/sms/phone'
import type { SmsFacts } from '~/shared/lib/sms/sms-facts'
import { noteVerdict } from '~/shared/lib/sms/sms-words'

// Three screens of one phone with the same SMS. In a row on a computer; on a
// narrow screen the row scrolls and snaps to a phone.
const props = defineProps<{ text: string, facts: SmsFacts, cuts: NoteCuts }>()

const os = defineModel<PhoneOs>('os', { required: true })
const theme = defineModel<PhoneTheme>('theme', { required: true })
const state = defineModel<NotificationState>('state', { required: true })

const OS_OPTIONS = PHONE_SYSTEMS.map(value => ({ value, label: PHONES[value].name }))
const STATE_OPTIONS = [
  { value: 'locked', label: 'Locked' },
  { value: 'short', label: 'Short' },
  { value: 'full', label: 'Full' },
] as const

const verdict = computed(() => noteVerdict(props.text, props.facts, os.value, state.value, props.cuts))

// The row takes the keyboard only while there is something to scroll to.
const row = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(row)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div class="phones">
    <div class="phones__controls">
      <SegmentedButtons v-model="os" :options="OS_OPTIONS" label="Phone" />
      <button
        type="button"
        class="phones__theme"
        :aria-label="theme === 'dark' ? 'Light phone' : 'Dark phone'"
        @click="theme = theme === 'dark' ? 'light' : 'dark'"
      >
        <FeatureIcon :svg="PHONE_ICONS[theme === 'dark' ? 'sun' : 'moon']" />
      </button>
    </div>
    <div ref="row" class="phones__row" role="group" aria-label="The SMS on a phone" :tabindex="isScrollable ? 0 : undefined">
      <div class="phones__item">
        <div class="phones__head">
          <h2>Notification</h2>
          <SegmentedButtons v-model="state" :options="STATE_OPTIONS" label="Notification" size="small" />
        </div>
        <PhoneFrame :os="os" :theme="theme" is-wall><PhoneWall v-bind="{ os, state, text, facts }" /></PhoneFrame>
        <p class="phones__caption" aria-live="polite">
          {{ verdict.text }}
          <SmsVerdict v-if="verdict.mark" :tone="verdict.mark.tone">{{ verdict.mark.text }}</SmsVerdict>
        </p>
      </div>
      <div class="phones__item">
        <div class="phones__head"><h2>List of messages</h2></div>
        <PhoneFrame :os="os" :theme="theme"><PhoneList :os="os" :text="text" /></PhoneFrame>
        <p class="phones__caption">Next to the other SMS this number got.</p>
      </div>
      <div class="phones__item">
        <div class="phones__head"><h2>Open message</h2></div>
        <PhoneFrame :os="os" :theme="theme"><PhoneThread v-bind="{ os, text, facts }" /></PhoneFrame>
        <p class="phones__caption">The conversation with this sender.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.phones {
  /* Three phones and two gaps of 20 px fill the 780 px next to the text. */
  --phone-width: 246;

  min-width: 0;
}

.phones__controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 14px;
}

.phones__theme {
  --icon-size: 20px;

  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  color: theme('colors.on-dark.secondary');
}

.phones__theme:hover {
  background: theme('colors.landing-surface');
  color: #fff;
}

.phones__theme:focus-visible,
.phones__row:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.phones__row {
  display: grid;
  /* As wide as the phones, whatever the font of the headings. */
  grid-template-columns: repeat(3, calc(var(--phone-width) * 1px));
  align-items: start;
  justify-content: space-between;
  gap: 20px;
}

.phones__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 38px;
  margin-bottom: 10px;
}

.phones__head h2 {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.phones__caption {
  --icon-size: 16px;

  /* As wide as the phone: a longer line never moves the next one. */
  width: calc(var(--phone-width) * 1px);
  min-height: 40px;
  margin-top: 12px;
  font-size: 13.5px;
  line-height: 1.45;
  color: theme('colors.on-dark.secondary');
}

@media (min-width: 1280px) and (max-width: 1299px) {
  .phones {
    --phone-width: 240;
  }
}

@media (max-width: 1279px) {
  .phones {
    --phone-width: 258;
  }

  .phones__row {
    justify-content: space-around;
  }
}

@media (max-width: 899px) {
  .phones {
    --phone-width: 270;
  }

  .phones__row {
    display: flex;
    justify-content: flex-start;
    margin: 0 -32px;
    padding: 2px 32px 8px;
    overflow-x: auto;
    scroll-padding: 32px;
    scroll-snap-type: x mandatory;
  }

  .phones__item {
    flex: none;
    width: calc(var(--phone-width) * 1px);
    scroll-snap-align: start;
  }
}

@media (max-width: 767px) {
  .phones__controls {
    justify-content: space-between;
  }

  .phones__theme {
    width: 44px;
    height: 44px;
  }

  .phones__row {
    margin: 0 -16px;
    padding: 2px 16px 8px;
    scroll-padding: 16px;
  }

  .phones__head {
    height: 48px;
  }
}
</style>
