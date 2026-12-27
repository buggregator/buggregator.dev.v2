<script setup lang="ts">
import InviteDetail from '~/components/features/email/InviteDetail.vue'
import { DELIVERY_INVITE } from '~/data/email-demo'

// The invite of the delivery mail in its day: the drawing of the app
// (frontend, mail-calendar.vue, the view Day in the dark theme). An hour
// before the event and one after it.
const { from, to, title, time, when, where, week, month, zone } = DELIVERY_INVITE
const FIRST = from - 1
const HOURS = Array.from({ length: to - from + 2 }, (_, i) => `${String(FIRST + i).padStart(2, '0')}:00`)
const event = { '--from': from - FIRST, '--hours': to - from }
</script>

<template>
  <div class="invite-calendar" role="group" :aria-label="`${title}, ${when}, in a calendar`">
    <div aria-hidden="true">
      <div class="invite-calendar__head"><span>{{ month }}</span><small>{{ zone }}</small></div>
      <div class="invite-calendar__days">
        <span v-for="([name, day], i) in week" :key="day" :class="{ 'is-on': i === 0 }">{{ name }}<b>{{ day }}</b></span>
      </div>
      <div class="invite-calendar__grid" :style="{ '--rows': HOURS.length }">
        <span v-for="(hour, i) in HOURS" :key="hour" :style="{ '--at': i }">{{ hour }}</span>
        <div class="invite-calendar__event" :style="event"><b>{{ title }}</b>{{ time }}<br>{{ where }}</div>
      </div>
    </div>
    <InviteDetail class="invite-calendar__detail" />
  </div>
</template>

<style scoped>
.invite-calendar {
  /* The colours of the drawn calendar, not of the page. */
  --c-bg: #17191e;
  --c-text: #f1f3f7;
  --c-2: #a9b0bd;
  --c-line: #2c3038;
  --c-ev: #187a71;
  --c-on: #fff;
  --c-ink: #7fdcd0;
  --c-ok: #5cdb95;

  background: var(--c-bg);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
  color: var(--c-text);
}

.invite-calendar__head {
  display: flex;
  gap: 10px;
  align-items: baseline;
  justify-content: space-between;
  padding: 13px 16px 9px;
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.015em;
}

.invite-calendar__head small {
  font-size: 12px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--c-2);
}

.invite-calendar__days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  border-bottom: 1px solid var(--c-line);
}

.invite-calendar__days span {
  padding: 3px 0 7px;
  font-size: 12px;
  text-align: center;
  color: var(--c-2);
}

.invite-calendar__days b {
  display: block;
  width: 30px;
  margin: 1px auto 0;
  border-radius: 15px;
  font-size: 17px;
  font-weight: 500;
  line-height: 30px;
  color: var(--c-text);
}

.invite-calendar__days .is-on {
  font-weight: 600;
  color: var(--c-ink);
}

.invite-calendar__days .is-on b {
  background: var(--c-ev);
  font-weight: 650;
  color: var(--c-on);
}

.invite-calendar__grid {
  --row: 46px;

  position: relative;
  height: calc(var(--rows) * var(--row) + 10px);
  background: repeating-linear-gradient(var(--c-line) 0 1px, transparent 1px var(--row)) 46px 10px / 100% 100% no-repeat;
}

/* The line between the hours and the day. */
.invite-calendar__grid::before {
  position: absolute;
  inset: 0 auto 0 46px;
  border-left: 1px solid var(--c-line);
  content: "";
}

.invite-calendar__grid > span {
  position: absolute;
  top: calc(var(--at) * var(--row) + 10px);
  left: 0;
  width: 39px;
  font-size: 11px;
  text-align: right;
  color: var(--c-2);
  transform: translateY(-50%);
}

.invite-calendar__event {
  position: absolute;
  top: calc(var(--from) * var(--row) + 11px);
  right: 12px;
  left: 49px;
  height: calc(var(--hours) * var(--row) - 2px);
  padding: 8px 11px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--c-ev);
  line-height: 1.3;
  color: var(--c-on);
}

.invite-calendar__event b {
  display: block;
  font-weight: 600;
}

.invite-calendar__detail {
  border-top: 1px solid var(--c-line);
}
</style>
