<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import ChannelLabel from './ChannelLabel.vue'
import { BROADCAST_ICONS } from './broadcast-icons'
import { channelRows, eventsOf, FIRST_PRODUCT, FOLD_MIN, productEvents } from './broadcast-story'

// How many channels a shop has, and how few rows Buggregator makes of them.
const count = ref(38)
const inputId = useId()

const orders = eventsOf('ok', true).filter(e => !e.channel.startsWith('products.'))
const isFolded = computed(() => count.value >= FOLD_MIN)
const products = computed(() => productEvents(count.value))
// The top of the list, as much as the card holds.
const rows = computed(() => channelRows([...orders, ...products.value]).slice(0, 5))
const summary = computed(() => isFolded.value
  ? `${count.value} channels, products.${FIRST_PRODUCT} to products.${FIRST_PRODUCT + count.value - 1}, are one row. Open it to see all their events.`
  : 'Under five they stay as they are.')
</script>

<template>
  <div class="fold">
    <div class="fold__control">
      <label :for="inputId">Products on sale <output :for="inputId">{{ count }}</output></label>
      <input :id="inputId" v-model.number="count" type="range" min="1" max="60">
      <p aria-live="polite">{{ summary }}</p>
    </div>
    <div class="fold__many" aria-hidden="true">
      <span v-for="{ channel } in products" :key="channel">{{ channel }}</span>
    </div>
    <FeatureIcon class="fold__arrow" :svg="BROADCAST_ICONS['arrow-right']" />
    <ul class="fold__few" aria-label="Channels in Buggregator">
      <li v-for="row in rows" :key="row.id" :class="{ 'fold__folded': row.channels.length > 1 }"><ChannelLabel :row="row" /></li>
    </ul>
  </div>
</template>

<style scoped>
.fold {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 40px 330px;
  gap: 24px;
  align-items: center;
}

.fold__control label {
  display: flex;
  justify-content: space-between;
  font-size: 15px;
  font-weight: 600;
}

.fold__control output {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

.fold__control p {
  min-height: 66px;
  margin-top: 6px;
  font-size: 14.5px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.fold__control input {
  width: 100%;
  height: 44px;
  accent-color: #60a5fa;
  cursor: pointer;
}

.fold__control input:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.fold__many {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-content: center;
  /* Room for all 60: the slider stays under the pointer. */
  min-height: 432px;
}

.fold__many span {
  padding: 3px 8px;
  border-radius: 5px;
  background: theme('colors.landing-elevated');
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.5;
  color: var(--kind-public);
}

.fold__arrow {
  --icon-size: 30px;

  justify-self: center;
  color: theme('colors.on-dark.secondary');
}

.fold__few {
  display: grid;
  gap: 4px;
  align-content: start;
  height: 290px;
  margin: 0;
  padding: 10px;
  overflow: hidden;
  border: 1px solid #374151;
  border-radius: 12px;
  background: #111827;
  font-size: 13px;
  list-style: none;
}

.fold__few li {
  padding: 7px 11px;
  border-radius: 7px;
}

.fold__few .fold__folded {
  outline: 1px solid theme('colors.accent.DEFAULT');
  background: #1e2f4d;
}

@media (max-width: 1279px) {
  .fold {
    grid-template-columns: minmax(0, 1fr) 30px 300px;
  }

  .fold__control {
    grid-column: 1 / -1;
  }

  .fold__control p {
    min-height: 0;
  }

  .fold__many {
    min-height: 262px;
  }
}

@media (max-width: 899px) {
  .fold {
    grid-template-columns: minmax(0, 1fr);
  }

  .fold__arrow {
    transform: rotate(90deg);
  }

  .fold__many {
    align-content: start;
    min-height: 0;
  }
}

@media (max-width: 767px) {
  .fold__control p {
    min-height: 66px;
  }
}
</style>
