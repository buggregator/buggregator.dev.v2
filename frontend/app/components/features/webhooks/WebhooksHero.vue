<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import BoardWires from '~/components/features/webhooks/BoardWires.vue'
import ChatWindow from '~/components/features/webhooks/ChatWindow.vue'
import DeliveryReport from '~/components/features/webhooks/DeliveryReport.vue'
import EventCard from '~/components/features/webhooks/EventCard.vue'
import ReceiverCard from '~/components/features/webhooks/ReceiverCard.vue'
import RouteCard from '~/components/features/webhooks/RouteCard.vue'
import WorkflowSteps from '~/components/features/webhooks/WorkflowSteps.vue'
import { useBoardWires } from '~/components/features/webhooks/useBoardWires'
import { useDelivery } from '~/components/features/webhooks/useDelivery'
import { WEBHOOK_ICONS } from '~/components/features/webhooks/webhook-icons'
import { EVENT_CHOICES, eventOf, N8N_STATES, RECEIVER_STATES, ROUTES } from '~/data/webhooks-demo'
import { takes } from '~/shared/lib/webhooks/delivery'

// The hero of /features/webhooks: an event goes over the wiring board to the
// webhooks of its type; n8n behind the first one can be broken in three ways.
const [N8N, LINKS, ARCHIVE] = ROUTES as [typeof ROUTES[0], typeof ROUTES[0], typeof ROUTES[0]]

const board = ref<HTMLElement | null>(null)
const wires = useBoardWires(board)
const { event, receiver, isForChat, tries, second, flight, isOver, sendEvent, setReceiver } = useDelivery(board)

const eventChoice = computed({ get: () => event.value, set: sendEvent })
const receiverChoice = computed({ get: () => receiver.value, set: setReceiver })

const shownEvent = computed(() => eventOf(event.value))
const taken = computed(() => ROUTES.map(route => takes(route.event, event.value)))
const state = computed(() => RECEIVER_STATES[receiver.value])
const reachesChat = computed(() => isForChat.value && state.value.reachesChat)
// n8n that came back is broken only until the third try.
const isN8nBroken = computed(() => isForChat.value && receiver.value !== 'running' && !(reachesChat.value && isOver.value))

const steps = computed(() => {
  if (!isOver.value || !isForChat.value) return 'idle'
  return reachesChat.value ? 'passed' : 'failed'
})
const quiet = computed(() => {
  if (!isForChat.value) return 'Quiet. This webhook takes errors only.'
  return isOver.value ? 'Nobody here knows that order NW-20418 failed.' : 'Nothing yet'
})
const isMailChecked = computed(() => event.value === 'smtp')
const hasArrived = computed(() => !flight.value)
</script>

<template>
  <section class="hooks-hero">
    <div class="hooks-hero__wrap">
      <FeatureIntro
        feature="webhooks"
        layout="row"
        title="Nobody watches a debugger all night. Let it call you"
        text="Buggregator can send every new event on to an address of yours: an n8n workflow, a script, your own service. You name the type and the address."
        app-href="#screen"
      />

      <div class="hooks-hero__stage">
        <div class="hooks-hero__controls">
          <div><span>An event comes in</span><SegmentedButtons v-model="eventChoice" :options="EVENT_CHOICES" label="Event" /></div>
          <div><span>n8n is</span><SegmentedButtons v-model="receiverChoice" :options="N8N_STATES" label="State of n8n" /></div>
        </div>

        <div ref="board" class="hooks-hero__board">
          <BoardWires :wires="wires" :taken="taken" :broken="[isN8nBroken, false, false]" :flight="flight" />
          <EventCard class="hooks-hero__event" data-node="event" :event="shownEvent" />

          <RouteCard data-node="route" :route="N8N" :is-taken="taken[0]!" />
          <ReceiverCard data-node="receiver" class="hooks-hero__n8n" :icon="WEBHOOK_ICONS.workflow" name="n8n workflow" :answer="isOver && isForChat ? state.name : ''">
            <WorkflowSteps :state="steps" />
            <ChatWindow :has-message="isOver && reachesChat" :empty-text="quiet" />
          </ReceiverCard>

          <RouteCard data-node="route" :route="LINKS" :is-taken="taken[1]!" />
          <ReceiverCard data-node="receiver" :icon="WEBHOOK_ICONS.checklist" name="Link check, a script" :answer="isMailChecked && hasArrived ? '204' : ''">
            <p v-if="isMailChecked">1 link checked: <b>200, https</b>. The mail names the order.</p>
            <p v-else>Waits for mail.</p>
          </ReceiverCard>

          <RouteCard data-node="route" :route="ARCHIVE" :is-taken="taken[2]!" />
          <ReceiverCard data-node="receiver" :icon="WEBHOOK_ICONS.archive" name="Archive, a file a day" :answer="hasArrived ? '200' : ''">
            <p><b>+1 line</b> in 2026-12-24.jsonl: {{ event }}, {{ shownEvent.facts.project }}</p>
          </ReceiverCard>
        </div>

        <DeliveryReport :receiver="receiver" :tries="tries" :second="second" :is-over="isOver" :is-for-chat="isForChat" :taken-count="taken.filter(Boolean).length" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hooks-hero {
  --title-width: 30em;

  padding: var(--feature-hero-top) 0 40px;
  background: theme('colors.landing-deepest');
}

.hooks-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.hooks-hero__stage {
  overflow: hidden;
  margin-top: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-base');
}

.hooks-hero__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.hooks-hero__controls > div {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.hooks-hero__controls span {
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.hooks-hero__board {
  position: relative;
  display: grid;
  grid-template-columns: 216px 342px minmax(0, 1fr);
  gap: 14px 72px;
  align-items: center;
  padding: 16px 22px;
  background: radial-gradient(#252b36 1.1px, transparent 1.2px) 10px 10px / 20px 20px;
}

.hooks-hero__event {
  grid-row: 1 / 4;
}

.hooks-hero__n8n {
  justify-content: flex-start;
  min-height: 232px;
}

/* One line over the buttons, which stand lower. */
@media (min-width: 1200px) {
  .hooks-hero :deep(.feature-intro__title) {
    white-space: nowrap;
  }
}

@media (max-width: 1199px) {
  .hooks-hero__board {
    grid-template-columns: 180px 296px minmax(0, 1fr);
    column-gap: 44px;
  }
}

/* No wires: each webhook stands on top of its receiver. */
@media (max-width: 999px) {
  .hooks-hero__board {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    align-items: stretch;
    padding: 16px;
  }

  .hooks-hero__event {
    grid-row: auto;
    margin-bottom: 18px;
  }

  .hooks-hero__n8n {
    min-height: 0;
  }

  .hooks-hero__board > :deep(.receiver),
  .hooks-hero__board > :deep(.route-card--missed) {
    margin-bottom: 14px;
  }

  .hooks-hero__board > :deep(.route-card--missed + .receiver) {
    display: none;
  }
}

@media (max-width: 767px) {
  .hooks-hero {
    padding: var(--feature-hero-top) 0 32px;
  }

  .hooks-hero__wrap {
    padding: 0 16px;
  }

  .hooks-hero__controls {
    padding: 12px;
  }

  .hooks-hero__controls > div,
  .hooks-hero__controls :deep(.segments) {
    width: 100%;
  }

  .hooks-hero__controls :deep(.segments__button) {
    flex: 1;
    padding: 0 4px;
  }
}
</style>
