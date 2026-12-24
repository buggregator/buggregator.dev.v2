<script setup lang="ts">
import { PHONE_ICONS } from '~/components/features/sms/phone-icons'
import { SITE_ICONS } from '~/data/feature-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import PhoneNote from '~/components/features/sms/PhoneNote.vue'
import type { NotificationState, PhoneOs } from '~/shared/lib/sms/phone'
import type { SmsFacts } from '~/shared/lib/sms/sms-facts'

// The first screen: the lock screen of an iPhone, the shade of an Android.
defineProps<{ os: PhoneOs, state: NotificationState, text: string, facts: SmsFacts }>()

const TILES = [
  { svg: SITE_ICONS.wifi, label: 'Internet', isOn: true },
  { svg: PHONE_ICONS.bluetooth, label: 'Bluetooth', isOn: true },
  { svg: PHONE_ICONS.bell, label: 'Silent', isOn: false },
  { svg: PHONE_ICONS.flashlight, label: 'Torch', isOn: false },
] as const
</script>

<template>
  <template v-if="os === 'ios'">
    <div aria-hidden="true">
      <div class="wall__day">Thursday 24 December</div>
      <div class="wall__clock">12:47</div>
    </div>
    <div class="wall__low"><PhoneNote v-bind="{ os, state, text, facts }" /></div>
  </template>
  <div v-else class="shade">
    <div aria-hidden="true">
      <div class="shade__clock">12:47 <small>Thu, 24 Dec</small></div>
      <div class="shade__tiles">
        <span v-for="tile in TILES" :key="tile.label" :class="{ 'is-on': tile.isOn }"><FeatureIcon :svg="tile.svg" />{{ tile.label }}</span>
      </div>
    </div>
    <PhoneNote v-bind="{ os, state, text, facts }" />
  </div>
</template>

<style scoped>
.wall__day {
  margin-top: 18px;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.5;
  text-align: center;
}

.wall__clock {
  font-size: 92px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
  text-align: center;
}

.wall__low {
  margin-top: auto;
  padding: 0 10px 50px;
}

.shade {
  padding: 6px 12px;
}

.shade__clock {
  padding: 4px 8px 2px;
  font-size: 30px;
  font-weight: 500;
  line-height: 1.45;
}

.shade__clock small {
  margin-left: 6px;
  font-size: 15px;
  color: var(--p-s);
}

.shade__tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 8px 0 16px;
}

.shade__tiles span {
  --icon-size: 20px;
}

.shade__tiles > span {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 58px;
  padding: 0 16px;
  border-radius: 22px;
  background: var(--p-f);
  font-size: 14.5px;
  font-weight: 500;
}

.shade__tiles > .is-on {
  background: var(--p-av);
  color: var(--p-avt);
}
</style>
