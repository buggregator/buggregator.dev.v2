<script setup lang="ts">
import ChannelLabel from './ChannelLabel.vue'
import EventDetail from './EventDetail.vue'
import { channelRows, eventsOfRow, ORDER_CHANNEL, PUBLIC_CHANNEL, SHIPPED_AT, sizeOf, type Broadcast } from './broadcast-story'

// The Broadcast page of the app, drawn: channels on the left, the events of
// the open one on the right, the newest event open.
const props = defineProps<{
  events: Broadcast[]
  // The order was shipped and no event came.
  isMissing: boolean
  // The visitor's run, 0 on page load: a new one brings a new row.
  run: number
}>()
const openChannel = defineModel<string>('channel', { required: true })

const rows = computed(() => channelRows(props.events))
const shown = computed(() => eventsOfRow(props.events, rows.value.find(r => r.id === openChannel.value)))
const isGap = computed(() => props.isMissing && openChannel.value === ORDER_CHANNEL)
const isNew = (event: Broadcast) => event.time === SHIPPED_AT
const hasDetail = computed(() => openChannel.value === ORDER_CHANNEL || openChannel.value === PUBLIC_CHANNEL)

// On a phone the channels are chips in a row: the open one stays in sight.
const channelList = ref<HTMLElement | null>(null)
watch([openChannel, rows], () => {
  const list = channelList.value
  const chip = list?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (!list || !chip) return
  const left = chip.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft
  const isInSight = left >= list.scrollLeft && left + chip.offsetWidth <= list.scrollLeft + list.clientWidth
  if (!isInSight) list.scrollLeft = left - 8
}, { flush: 'post' })
</script>

<template>
  <div class="console">
    <h2 class="console__title">Buggregator <span>Broadcast</span></h2>
    <div class="console__body">
      <ul ref="channelList" class="console__channels" aria-label="Channels">
        <li v-for="row in rows" :key="row.id">
          <button type="button" class="console__channel" :class="{ 'console__channel--stray': row.id === PUBLIC_CHANNEL }" :aria-pressed="row.id === openChannel" @click="openChannel = row.id">
            <ChannelLabel :row="row" />
          </button>
        </li>
      </ul>
      <div class="console__events" tabindex="0" role="group" aria-label="Events of the channel">
        <div v-if="isGap" class="console__gap">{{ SHIPPED_AT }}: nothing came</div>
        <div
          v-for="(event, i) in shown"
          :key="`${event.channel} ${event.time} ${isNew(event) ? run : ''}`"
          class="console__event"
          :class="{ 'console__event--open': i === 0 && !isGap, 'console__event--in': run > 0 && isNew(event) }"
        >
          <span>{{ event.time }}</span><b>{{ event.name }}</b><span class="console__size">{{ sizeOf(event.data) }} B</span><span class="console__data">{{ event.data }}</span>
        </div>
        <EventDetail v-if="hasDetail && shown[0]" :event="shown[0]" :before="shown[1]" :is-new="isNew(shown[0])" :has-payload="!isGap" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.console {
  background: var(--bg);
}

.console__title span {
  font-size: 13px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.console__body {
  display: grid;
  flex: 1;
  grid-template-columns: 212px minmax(0, 1fr);
  min-height: 0;
  border-top: 1px solid var(--line);
}

.console__channels {
  display: grid;
  gap: 3px;
  align-content: start;
  margin: 0;
  padding: 8px;
  overflow: auto;
  border-right: 1px solid var(--line);
  list-style: none;
}

.console__channel {
  width: 100%;
  min-height: 46px;
  padding: 5px 10px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 12.5px;
}

.console__channel:hover {
  background: var(--surface);
}

.console__channel[aria-pressed="true"] {
  box-shadow: inset 3px 0 0 var(--link);
  background: var(--surface-2);
}

.console__channel--stray {
  box-shadow: inset 0 0 0 1.5px theme('colors.warn.DEFAULT');
}

.console__channel:focus-visible,
.console__events:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.console__events {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: auto;
}

.console__event {
  display: grid;
  flex: none;
  grid-template-columns: 44px 100px 44px minmax(0, 1fr);
  gap: 10px;
  padding: 7px 14px;
  border-bottom: 1px solid var(--line);
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.5;
  white-space: nowrap;
  color: var(--text-2);
}

.console__event b {
  font-weight: 500;
  color: var(--text);
}

.console__data {
  overflow: hidden;
  text-overflow: ellipsis;
}

.console__event--open {
  background: var(--line);
}

.console__event--in {
  animation: console-in 400ms ease-out both;
}

@keyframes console-in {
  from {
    opacity: 0;
    transform: translateX(-18px);
  }
}

.console__gap {
  margin: 10px 12px;
  padding: 7px 14px;
  border: 1.5px dashed var(--line-strong);
  border-radius: 8px;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text-2);
}

@media (max-width: 1279px) {
  .console__body {
    grid-template-columns: 188px minmax(0, 1fr);
  }

  .console__event {
    grid-template-columns: 42px 100px minmax(0, 1fr);
  }

  .console__size {
    display: none;
  }
}

@media (max-width: 767px) {
  .console__body {
    display: block;
  }

  .console__channels {
    display: flex;
    overflow-x: auto;
    border-right: 0;
    border-bottom: 1px solid var(--line);
    scrollbar-width: none;
  }

  .console__channels li {
    flex: none;
  }

  .console__channel {
    min-width: 170px;
  }

  .console__events {
    /* The same in every case: the page under it does not jump. */
    height: 480px;
  }

  .console__event {
    grid-template-columns: 42px minmax(0, 1fr);
  }

  .console__data {
    grid-column: 1 / -1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .console__event--in {
    animation: none;
  }
}
</style>
