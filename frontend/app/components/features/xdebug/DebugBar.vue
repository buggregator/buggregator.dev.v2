<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import ControlButton from './ControlButton.vue'
import StopDialog from './StopDialog.vue'
import { CONTROLS } from './controls'
import { clockTime, type Step } from './debugger'

// The bar over the code: the six commands of the app and the countdown.
const props = defineProps<{ isEnded: boolean, isStepped: boolean, secondsLeft: number }>()
const emit = defineEmits<{ step: [Step], release: [], stop: [] }>()

const isAsking = defineModel<boolean>('isAsking', { required: true })
const bar = ref<HTMLElement | null>(null)

// Runs before the dialog leaves the page: a focus inside it goes to Stop,
// also when the time has run out.
watch(isAsking, (isOpen) => {
  if (!isOpen && document.activeElement?.closest('[role="alertdialog"]')) bar.value?.querySelector<HTMLElement>('[data-command="stop"]')?.focus()
})

function press(command: (typeof CONTROLS)[number]['command']) {
  if (props.isEnded) return
  isAsking.value = command === 'stop'
  if (command === 'release') emit('release')
  else if (command !== 'stop') emit('step', command)
}

function answer(choice: 'cancel' | 'release' | 'stop') {
  isAsking.value = false
  if (choice === 'release') emit('release')
  else if (choice === 'stop') emit('stop')
}
</script>

<template>
  <div ref="bar" class="debug-bar" role="group" aria-label="Debugger controls">
    <template v-for="control in CONTROLS" :key="control.command">
      <i v-if="control.command === 'release'" class="debug-bar__gap" />
      <ControlButton v-bind="control.look" :data-command="control.command" :is-off="isEnded" @click="press(control.command)" />
    </template>
    <span class="debug-bar__state">
      <span v-if="isStepped" class="debug-bar__last">Last step: you</span>
      <!-- Not a live region: a screen reader must not hear every second. -->
      <span v-if="!isEnded" class="debug-bar__idle" title="A paused script holds a PHP worker. Buggregator releases it after 10 minutes without a command.">
        <FeatureIcon name="clock" /><span class="debug-bar__idle-text">auto-release in</span><b>{{ clockTime(secondsLeft) }}</b>
      </span>
    </span>
    <StopDialog v-if="isAsking" @answer="answer" />
  </div>
</template>

<style scoped>
.debug-bar {
  position: relative;
  z-index: 4;
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
  min-height: 44px;
  padding: 0 8px;
  border-bottom: 1px solid var(--xd-line);
  background: var(--xd-bar);
}

.debug-bar__gap {
  width: 1px;
  height: 18px;
  margin: 0 2px;
  background: var(--xd-line);
}

.debug-bar__state {
  display: flex;
  gap: 6px;
  margin-left: auto;
  font-size: 12px;
  white-space: nowrap;
  color: var(--text-2);
}

.debug-bar__idle {
  --icon-size: 14px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  font-variant-numeric: tabular-nums;
}

.debug-bar__idle b {
  font-weight: 500;
}

@media (max-width: 1359px) {
  .debug-bar__last {
    display: none;
  }
}

@media (max-width: 1199px) {
  .debug-bar__idle-text {
    display: none;
  }
}

@media (max-width: 767px) {
  .debug-bar {
    position: sticky;
    top: 64px;
    gap: 2px;
    min-height: 52px;
    padding: 0 4px;
  }

  .debug-bar__gap {
    display: none;
  }
}

@media (max-width: 374px) {
  .debug-bar__idle .feature-icon {
    display: none;
  }
}

/* 320 px: six buttons take the whole line, the countdown goes under them. */
@media (max-width: 359px) {
  .debug-bar {
    flex-wrap: wrap;
    padding-bottom: 6px;
  }
}
</style>
