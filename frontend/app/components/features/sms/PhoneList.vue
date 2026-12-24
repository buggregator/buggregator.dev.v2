<script setup lang="ts">
import { PHONE_ICONS } from '~/components/features/sms/phone-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { PHONES, type PhoneOs } from '~/shared/lib/sms/phone'
import { OTHER_SMS, SMS_SENDER, type ListRow } from '~/data/sms-demo'

// The second screen: this SMS on top of the others the number got.
const props = defineProps<{ os: PhoneOs, text: string }>()

const rows = computed<ListRow[]>(() => [
  { from: SMS_SENDER, letter: SMS_SENDER[0], text: props.text || 'No text', time: '12:47' },
  ...OTHER_SMS,
])
</script>

<template>
  <div class="list" :class="`list--${os}`" :style="{ '--lines': PHONES[os].shortLines }">
    <div class="list__title">Messages</div>
    <div class="list__search" aria-hidden="true"><FeatureIcon name="search" />Search</div>
    <div v-for="(row, i) in rows" :key="row.from" class="list__row" :class="{ 'list__row--current': i === 0 }">
      <span class="list__dot" />
      <span class="ph-avatar" aria-hidden="true"><template v-if="row.letter">{{ row.letter }}</template><FeatureIcon v-else :svg="PHONE_ICONS.user" /></span>
      <div class="list__main">
        <div class="list__head"><b>{{ row.from }}</b><span>{{ row.time }}</span></div>
        <div class="ph-text list__text">{{ row.text }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.list__title {
  padding: 6px 18px 8px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.45;
}

.list__search {
  --icon-size: 20px;

  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  margin: 0 16px 8px;
  padding: 0 13px;
  border-radius: 19px;
  background: var(--p-f);
  font-size: 16px;
  color: var(--p-s);
}

.list__row {
  --avatar: 46px;

  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 14px 0 8px;
  font-size: 15px;
  line-height: 1.33;
}

.list__row--current {
  background: var(--p-f);
}

.list__dot {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.list__row--current .list__dot {
  background: var(--p-a);
}

.list__main {
  flex: 1;
  min-width: 0;
  padding: 10px 0;
  border-bottom: 1px solid var(--p-l);
}

.list__head {
  display: flex;
  gap: 6px;
}

.list__head b {
  flex: 1;
  font-size: 16.5px;
  font-weight: 600;
}

.list__head span {
  font-size: 14px;
  color: var(--p-s);
}

.list__text {
  min-height: 40px;
  color: var(--p-s);
}

.list--android .list__title {
  padding: 10px 20px 12px;
  font-size: 24px;
  font-weight: 500;
}

.list--android .list__row {
  gap: 14px;
  margin: 0 8px;
  padding: 0 12px;
  border-radius: 20px;
}

.list--android .list__dot {
  display: none;
}

.list--android .list__main {
  padding: 12px 0;
  border: 0;
}

.list--android .list__text {
  min-height: 0;
}

.list--android .list__row--current .list__text {
  font-weight: 700;
  color: var(--p-t);
}
</style>
