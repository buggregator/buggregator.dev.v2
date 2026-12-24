<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The team chat behind n8n: light on purpose, it is another program.
defineProps<{ hasMessage: boolean, emptyText: string }>()
</script>

<template>
  <div class="chat">
    <p class="chat__room">#checkout<span>team chat</span></p>
    <template v-if="hasMessage">
      <div class="chat__line">
        <span class="chat__face"><FeatureIcon name="webhook" /></span>
        <p><b>Buggregator</b><small>12:32</small><br>shop: No answer from payments after 5.00 s</p>
      </div>
      <div class="chat__line">
        <span class="chat__face chat__face--person" aria-hidden="true">M</span>
        <p><b>Max</b><small>12:33</small><br>On it. The provider took 6.17 s to answer.</p>
      </div>
    </template>
    <p v-else class="chat__empty">{{ emptyText }}</p>
  </div>
</template>

<style scoped>
.chat {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-height: 146px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f6f4ef;
  font-size: 13px;
  line-height: 1.45;
  color: #1d2321;
}

.chat__room {
  display: flex;
  justify-content: space-between;
  padding-bottom: 6px;
  border-bottom: 1px solid #ddd8cc;
  font-weight: 700;
}

.chat__room span {
  font-weight: 400;
  color: #5b625e;
}

.chat__line {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: 9px;
  overflow-wrap: anywhere;
  animation: chat-line 350ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.chat__line b {
  font-weight: 700;
}

.chat__line small {
  margin-left: 5px;
  font-size: 12px;
  color: #5b625e;
}

.chat__face {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: theme('colors.accent.strong-press');
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}

.chat__face--person {
  background: #1f3d36;
}

.chat__empty {
  max-width: 24em;
  margin: auto;
  text-align: center;
  color: #5b625e;
}

@keyframes chat-line {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .chat__line {
    animation: none;
  }
}
</style>
