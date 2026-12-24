<script setup lang="ts">
import { INFO_ICON } from '~/components/features/cron-monitoring/cron-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { SITE_ICONS } from '~/data/feature-icons'
import { CLOCK_ZONES, clockNights, hoursLabel, JOB_TIMES, type JobTime, type ZoneId } from '~/shared/lib/cron/clock-change'

// The two nights when the clocks change, for the job and zone of the visitor.
const TIMES = JOB_TIMES.map(value => ({ value, label: value }))
const ZONES = CLOCK_ZONES.map(({ id, label }) => ({ value: id, label }))

const time = ref<JobTime>('02:30')
const zone = ref<ZoneId>('berlin')
const nights = computed(() => clockNights(CLOCK_ZONES.find(z => z.id === zone.value)!, time.value))
</script>

<template>
  <div class="clocks__controls">
    <div>Job at <SegmentedButtons v-model="time" :options="TIMES" label="Time of the job" /></div>
    <div>Time zone <SegmentedButtons v-model="zone" :options="ZONES" label="Time zone" /></div>
  </div>
  <div class="clocks" aria-live="polite">
    <div v-for="(night, i) in nights" :key="i" class="clocks__night">
      <div>
        <h3>{{ night.date }}</h3>
        <p>{{ night.change }}</p>
      </div>
      <div class="clocks__hours" role="img" :aria-label="hoursLabel(night)">
        <div v-for="hour in night.hours" :key="hour.key" :class="hour.kind && `clocks__hour--${hour.kind}`">
          {{ hour.clock }}<i v-if="hour.mark" :class="{ clocks__none: hour.mark === 'none' }" />
        </div>
      </div>
      <div class="clocks__verdict">
        <b :class="{ 'clocks__verdict--ok': night.runs }"><FeatureIcon :svg="night.runs ? SITE_ICONS.check : INFO_ICON" />{{ night.verdict }}</b>
        <p>{{ night.text }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.clocks__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 26px;
  align-items: center;
}

.clocks__controls > div {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  font-size: 14.5px;
  font-weight: 600;
}

.clocks {
  display: grid;
  gap: 18px;
  margin-top: 20px;
}

.clocks__night {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr) 290px;
  gap: 28px;
  align-items: center;
  padding: 22px 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.clocks__night h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.clocks__night p {
  font-size: 14.5px;
  line-height: 1.45;
  color: theme('colors.on-dark.secondary');
}

.clocks__hours {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 5px;
}

.clocks__hours > div {
  position: relative;
  height: 74px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.6;
  color: var(--text-2);
}

.clocks__hours > div::after {
  position: absolute;
  font-family: "DM Sans", sans-serif;
  font-size: 12px;
  line-height: 1.2;
}

.clocks__hours > .clocks__hour--gone {
  border: 2px dashed var(--line-strong);
  background: none;
  color: var(--text-3);
}

.clocks__hour--gone::after {
  content: "no such hour";
  bottom: 7px;
  left: 8px;
}

.clocks__hours > .clocks__hour--again {
  background: var(--action-press);
  color: var(--text);
}

.clocks__hour--again::after {
  content: "again";
  top: 11px;
  right: 9px;
}

.clocks__hours i {
  position: absolute;
  bottom: 10px;
  left: 50%;
  width: 14px;
  height: 24px;
  margin-left: -7px;
  border-radius: 4px;
  background: var(--cron-ok);
}

.clocks__hours .clocks__none {
  bottom: 24px;
  height: 17px;
  border: 2px dashed var(--text-3);
  background: none;
}

.clocks__verdict b {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 600;
  color: var(--cron-wait);
}

.clocks__verdict .clocks__verdict--ok {
  color: var(--cron-ok);
}

/* Two lines: the other night stays where it is. */
.clocks__verdict p {
  min-height: 42px;
  margin-top: 3px;
}

@media (max-width: 1279px) {
  .clocks__night {
    grid-template-columns: minmax(0, 1fr) 270px;
  }

  .clocks__verdict p {
    min-height: 63px;
  }

  .clocks__hours {
    grid-row: 2;
    grid-column: 1 / -1;
  }
}

@media (max-width: 899px) {
  .clocks__verdict p {
    min-height: 42px;
  }

  .clocks__night {
    grid-template-columns: minmax(0, 1fr);
  }

  .clocks__hours {
    grid-row: auto;
  }
}

@media (max-width: 767px) {
  .clocks__night {
    padding: 18px 14px;
  }

  .clocks__hours {
    gap: 3px;
  }

  .clocks__hours > div {
    height: 88px;
    padding: 7px 5px;
    font-size: 12px;
  }

  .clocks__hour--gone::after {
    content: "gone";
    left: 5px;
  }

  .clocks__hour--again::after {
    top: 26px;
    right: auto;
    left: 5px;
  }
}
</style>
