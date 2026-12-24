<script setup lang="ts">
import CodeRows from './CodeRows.vue'
import EventCard from './EventCard.vue'
import FileBar from './FileBar.vue'
import ScrollBox from './ScrollBox.vue'
import { CHECKOUT_PARTS, MEASURES } from '~/data/dumps-demo'

// Checkout with ray()->measure() between its lines. The gap after each part
// is as high as its share of the whole time.
const total = MEASURES.at(-1)!.total
const slowest = Math.max(...MEASURES.map(m => m.sinceLast))
const seconds = (ms: number) => `${(ms / 1000).toFixed(4)} s`
const megabytes = (bytes: number) => `${(bytes / 1048576).toFixed(2)} MB`

const measures = MEASURES.map(m => ({
  line: m.line,
  share: m.sinceLast / total,
  isSlowest: m.sinceLast === slowest,
  sinceLast: seconds(m.sinceLast),
  facts: [['Total time', seconds(m.total)], ['Since last call', seconds(m.sinceLast)], ['Peak memory', megabytes(m.memory)]],
}))
</script>

<template>
  <div class="measure">
    <div class="measure__code">
      <FileBar folder="/app/src/" file="Checkout.php" />
      <ScrollBox class="measure__lines" label="Checkout.php">
        <template v-for="(rows, i) in CHECKOUT_PARTS" :key="i">
          <CodeRows :rows="rows" />
          <div v-if="measures[i]" class="measure__gap" :class="{ 'measure__gap--slowest': measures[i].isSlowest }" :style="{ '--share': measures[i].share.toFixed(4) }">
            <i aria-hidden="true" /><b>{{ measures[i].sinceLast }}</b>
          </div>
        </template>
      </ScrollBox>
    </div>
    <div class="measure__events">
      <EventCard v-for="m in measures" :key="m.line" source="ray" kind="measure" file="Checkout.php" :line="m.line" :is-hot="m.isSlowest">
        <dl class="measure__facts">
          <div v-for="[name, value] in m.facts" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></div>
        </dl>
      </EventCard>
    </div>
  </div>
</template>

<style scoped>
.measure {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: 20px;
}

.measure__code {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--code-bg);
}

.measure__lines {
  --full-height: 300px;

  padding: 10px 0 12px;
  font-size: 13px;
  line-height: 26px;
}

.measure__gap {
  display: flex;
  gap: 14px;
  align-items: center;
  height: max(20px, calc(var(--share) * var(--full-height)));
  padding-left: 58px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: var(--text-2);
}

/* The row has room for its text; the bar itself is to scale. */
.measure__gap i {
  width: 3px;
  height: max(2px, calc(var(--share) * var(--full-height)));
  border-radius: 2px;
  background: var(--line-strong);
}

.measure__gap b {
  font-weight: 500;
}

.measure__gap--slowest {
  background: linear-gradient(90deg, var(--accent-soft), transparent 75%);
  font-size: 30px;
  letter-spacing: -0.02em;
  color: theme('colors.hot.DEFAULT');
}

.measure__gap--slowest i {
  width: 6px;
  margin-left: -1px;
  background: theme('colors.hot.DEFAULT');
}

.measure__events {
  display: grid;
  gap: 14px;
  align-content: space-between;
}

.measure__facts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--bg);
}

.measure__facts div {
  padding: 10px 14px;
}

.measure__facts div + div {
  border-left: 1px solid var(--line);
}

.measure__facts dt {
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-3);
}

.measure__facts dd {
  margin-top: 2px;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

@media (max-width: 1199px) {
  .measure__facts div {
    padding: 9px 10px;
  }
}

@media (max-width: 899px) {
  .measure {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .measure__lines {
    --full-height: 200px;

    font-size: 11.5px;
  }

  .measure__gap {
    padding-left: 42px;
  }

  .measure__facts dd {
    font-size: 13px;
  }
}
</style>
