<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { codePieces } from '~/shared/lib/code/code-pieces'
import { BROADCAST_ICONS } from './broadcast-icons'
import { changesOf, PUBLIC_CHANNEL, shortChannel, sizeOf, type Broadcast } from './broadcast-story'

// The open event: what changed since the one before, and its payload.
const props = defineProps<{
  event: Broadcast
  before?: Broadcast
  // The event the visitor just shipped, not an older one.
  isNew: boolean
  hasPayload: boolean
}>()

const changes = computed(() => props.before ? changesOf(JSON.parse(props.before.data), JSON.parse(props.event.data)) : [])
const lost = computed(() => changes.value.find(c => c.after === 'null'))
// The lost value is marked in the payload.
const LOST = '"status": null'
const payload = computed(() => JSON.stringify(JSON.parse(props.event.data), null, 2).split(LOST).map(part => codePieces(part, 'json')))
</script>

<template>
  <div class="detail">
    <h3>Changes <span v-if="before">vs the previous {{ before.name }}, {{ before.time }}</span></h3>
    <template v-if="before">
      <ul>
        <li v-for="change in changes" :key="change.path">
          <i aria-hidden="true">~</i>{{ change.path }}: <s>{{ change.before }}</s> → <span :class="{ detail__null: change.after === 'null' }">{{ change.after }}</span>
        </li>
      </ul>
      <p v-if="lost" class="detail__note"><FeatureIcon name="alert" /><span>A listener that reads <code>e.{{ lost.path }}</code> gets nothing to show.</span></p>
      <p v-else-if="isNew" class="detail__note detail__note--ok"><FeatureIcon name="check" /><span>Sent by pusher-http-php 7.3.0.</span></p>
      <template v-if="hasPayload">
        <h3>Payload <span>{{ sizeOf(event.data) }} B</span></h3>
        <pre class="detail__payload"><template v-for="(part, i) in payload" :key="i"><mark v-if="i > 0">{{ LOST }}</mark><span v-for="(piece, j) in part" :key="j" :class="piece.kind && `detail__${piece.kind}`">{{ piece.text }}</span></template></pre>
      </template>
    </template>
    <template v-else>
      <p class="detail__note"><FeatureIcon :svg="BROADCAST_ICONS.info" /><span>The first {{ event.name }} on {{ PUBLIC_CHANNEL }}: nothing to compare with yet.</span></p>
      <h3>Same name, two channels</h3>
      <ul>
        <li class="channel-kind--public">public {{ shortChannel(event.channel) }} ← sent here</li>
        <li class="channel-kind--private">private {{ shortChannel(event.channel) }} ← the page listens here</li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.detail {
  display: grid;
  gap: 7px;
  padding: 11px 14px;
  font-size: 13.5px;
}

.detail h3 {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.35;
}

.detail h3 span {
  font-size: 12.5px;
  font-weight: 400;
  color: var(--text-3);
}

.detail ul,
.detail__payload {
  margin: 0;
  padding: 7px 12px;
  border-radius: 8px;
  background: var(--code-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
}

.detail ul {
  line-height: 1.8;
  list-style: none;
}

.detail li {
  overflow-wrap: anywhere;
}

.detail li i {
  margin-right: 8px;
  font-style: normal;
  color: theme('colors.warn.DEFAULT');
}

.detail s {
  color: var(--text-3);
}

.detail .detail__null {
  font-weight: 600;
  color: var(--err);
}

.detail__note {
  --icon-size: 17px;

  display: flex;
  gap: 9px;
  padding: 8px 12px;
  border: 1px solid var(--warn-line);
  border-radius: 8px;
  line-height: 1.5;
}

.detail__note .feature-icon {
  margin-top: 2px;
  color: theme('colors.warn.DEFAULT');
}

.detail__note--ok {
  border-color: var(--ok-line);
}

.detail__note--ok .feature-icon {
  color: theme('colors.ok.DEFAULT');
}

.detail__note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
}

.detail__payload {
  line-height: 1.45;
  white-space: pre-wrap;
  color: theme('colors.code.text');
}

.detail__string { color: theme('colors.code.string'); }
.detail__number { color: theme('colors.code.number'); }

.detail__payload mark {
  margin: 0 -4px;
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--accent);
  color: var(--on-accent);
}
</style>
