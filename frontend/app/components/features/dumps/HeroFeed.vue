<script setup lang="ts">
import ColorLog from './ColorLog.vue'
import DumpTree from './DumpTree.vue'
import EventCard from './EventCard.vue'
import PauseButtons from './PauseButtons.vue'
import PriceTable from './PriceTable.vue'
import { useOpenBranches } from './useOpenBranches'
import { CALL_LINE, ORDER } from '~/data/dumps-demo'
import recorded from '~/data/mocks/dumps-feature.json'
import type { HeroState } from '~/shared/lib/dumps/hero'
import type { DumpValue } from '~/shared/lib/dumps/tree'

// What arrives in Buggregator from line 11.
const props = defineProps<{ state: HeroState }>()
const emit = defineEmits<{ release: [lock: 'continued' | 'stopped'] }>()

const order = recorded.order as DumpValue
const { open, toggle } = useOpenBranches(order)

const KINDS = { dump: order.text, table: 'table', color: 'log', pause: 'create_lock' }
const isEmpty = computed(() => props.state.destination === 'answer')
</script>

<template>
  <div class="hero-feed">
    <div class="hero-feed__bar"><b>Buggregator</b><span v-if="!isEmpty">1 event</span></div>
    <div class="hero-feed__list">
      <p v-if="isEmpty" class="hero-feed__empty">Nothing here. The dump went into the answer.</p>
      <EventCard v-else :source="state.call === 'dump' ? 'dump' : 'ray'" :kind="KINDS[state.call]" file="OrderController.php" :line="CALL_LINE">
        <DumpTree v-if="state.call === 'dump'" :value="order" :open="open" is-wrapped @toggle="toggle" />
        <PriceTable v-else-if="state.call === 'table'" />
        <ColorLog v-else-if="state.call === 'color'" :text="ORDER.status" color="red" />
        <PauseButtons v-else :lock="state.lock" @release="emit('release', $event)" />
      </EventCard>
    </div>
  </div>
</template>

<style scoped>
.hero-feed {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--surface);
}

.hero-feed__bar {
  display: flex;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid var(--line);
  font-size: 13.5px;
  line-height: 38px;
}

.hero-feed__bar b {
  font-weight: 600;
}

.hero-feed__bar span {
  color: var(--text-3);
}

.hero-feed__list {
  flex: 1;
  min-height: 0;
  padding: 14px;
  overflow: auto;
}

.hero-feed__empty {
  display: grid;
  place-items: center;
  height: 100%;
  padding: 24px;
  border: 1.5px dashed var(--line-strong);
  border-radius: 10px;
  font-size: 14px;
  text-align: center;
  color: var(--text-3);
}
</style>
