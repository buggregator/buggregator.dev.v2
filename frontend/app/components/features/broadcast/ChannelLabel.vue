<script setup lang="ts">
import { shortChannel, type ChannelRow } from './broadcast-story'

// Name, kind and number of events of one row of the channel list.
defineProps<{ row: ChannelRow }>()
</script>

<template>
  <span class="channel-label">
    <span class="channel-label__name">{{ shortChannel(row.id) }}</span>
    <small :class="`channel-kind--${row.kind}`">{{ row.kind }}{{ row.channels.length > 1 ? `, ${row.channels.length} channels` : '' }}</small>
    <b>{{ row.count }}</b>
  </span>
</template>

<style scoped>
.channel-label {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0 8px;
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
  line-height: 1.45;
  text-align: left;
}

.channel-label__name {
  overflow-wrap: anywhere;
}

.channel-label small {
  grid-column: 1;
  font-family: "DM Sans", sans-serif;
  font-size: 12px;
  line-height: 1.3;
}

.channel-label b {
  grid-row: 1 / 3;
  grid-column: 2;
  align-self: center;
  font-size: 12px;
  font-weight: 500;
  color: var(--text-2);
}
</style>
