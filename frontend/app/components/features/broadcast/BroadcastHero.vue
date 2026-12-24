<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import BackendPanel from './BackendPanel.vue'
import ChannelConsole from './ChannelConsole.vue'
import CustomerPage from './CustomerPage.vue'
import { CASES, caseOf, FLIGHT_MS } from './broadcast-story'
import { useShipment } from './useShipment'

// The hero of /features/broadcast-events: one stuck page, three causes. The
// backend, Buggregator and the customer's page side by side.
const { caseId, isSent, flight, openChannel, run, events, isDelivered, ship } = useShipment()

const verdict = computed(() => isSent.value ? caseOf(caseId.value).verdict : 'The order is shipped. Anna’s page should say so in a moment.')
</script>

<template>
  <section class="broadcast-hero">
    <div class="broadcast-hero__wrap">
      <FeatureIntro
        feature="broadcast"
        layout="row"
        title="The page did not update. Was the event even sent?"
        text="Laravel Reverb, Pusher, soketi: your backend sends, the browser listens, and nobody sees what went by. Buggregator stands in between and shows it."
      />

      <div class="lab">
        <div class="lab__story">
          <ol aria-label="What went wrong">
            <li v-for="item in CASES" :key="item.id">
              <button type="button" class="lab__case" :aria-pressed="caseId === item.id" @click="ship(item.id)">{{ item.label }}</button>
            </li>
          </ol>
          <p aria-live="polite">{{ verdict }}</p>
        </div>
        <div class="lab__panels">
          <BackendPanel class="lab__panel lab__panel--backend" @ship="ship()" />
          <ChannelConsole v-model:channel="openChannel" class="lab__panel lab__panel--console" :events="events" :is-missing="isSent && caseId === 'none'" :run="run" />
          <CustomerPage class="lab__panel lab__panel--customer" :is-delivered="isDelivered" :is-sent="isSent" />
          <span v-if="flight" :key="flight" class="lab__flight" :class="`lab__flight--${flight}`" :style="{ animationDuration: `${FLIGHT_MS}ms` }" aria-hidden="true">order.status</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.broadcast-hero {
  --title-width: 17em;

  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 50% 60% at 50% 40%, rgba(196, 181, 253, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.broadcast-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.lab {
  margin-top: 22px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.lab__story {
  display: flex;
  gap: 18px;
  align-items: center;
  padding: 14px 18px;
  border-bottom: 1px solid theme('colors.landing-border');
}

.lab__story ol {
  display: flex;
  flex: none;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.lab__story p {
  display: grid;
  align-content: center;
  min-height: 44px;
  font-size: 15px;
  line-height: 1.45;
  color: theme('colors.code.text');
}

.lab__case {
  min-height: 36px;
  padding: 0 13px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-base');
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.code.text');
}

.lab__case:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.lab__case[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.lab__case:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.lab__panels {
  --backend-width: 250px;
  --customer-width: 276px;

  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  grid-template-columns: var(--backend-width) minmax(0, 1fr) var(--customer-width);
  height: 504px;
}

.lab__panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 18px;
}

.lab__panel + .lab__panel {
  border-left: 1px solid theme('colors.landing-border');
}

.lab__panel--console {
  padding: 0;
}

.lab__panel :deep(h2) {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  min-height: 30px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.lab__panel--console :deep(h2) {
  min-height: 48px;
  padding: 16px 18px 8px;
}

/* The event on its way: from the middle of one panel to the middle of the next. */
.lab__flight {
  --backend-middle: calc(var(--backend-width) / 2);
  --console-middle: calc((100% + var(--backend-width) - var(--customer-width)) / 2);
  --customer-middle: calc(100% - var(--customer-width) / 2);

  position: absolute;
  z-index: 9;
  top: 230px;
  padding: 4px 10px;
  border-radius: 7px;
  background: #fff;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
  color: #111827;
  pointer-events: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  transform: translateX(-50%);
  animation: lab-flight ease-in-out both;
}

.lab__flight--in {
  --from: var(--backend-middle);
  --to: var(--console-middle);
}

.lab__flight--on {
  --from: var(--console-middle);
  --to: var(--customer-middle);
}

@keyframes lab-flight {
  0% { left: var(--from); opacity: 0; }
  15%, 85% { opacity: 1; }
  100% { left: var(--to); opacity: 0; }
}

@media (max-width: 1279px) {
  .lab__story {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .lab__panels {
    grid-template-rows: none;
    grid-template-columns: minmax(0, 1fr) var(--customer-width);
    height: auto;
  }

  .lab__panel--backend {
    display: grid;
    grid-column: 1 / -1;
    border-bottom: 1px solid theme('colors.landing-border');
  }

  .lab__panel--console,
  .lab__panel--customer {
    height: 500px;
  }

  .lab__panel--console.lab__panel {
    border-left: 0;
  }

  .lab__flight {
    display: none;
  }
}

@media (max-width: 767px) {
  .broadcast-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .broadcast-hero__wrap {
    padding: 0 16px;
  }

  .lab {
    margin: 20px -8px 0;
  }

  .lab__story {
    padding: 12px;
  }

  .lab__story ol {
    width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .lab__story p {
    align-content: start;
    min-height: 88px;
  }

  .lab__case {
    min-height: 44px;
  }

  .lab__panels {
    display: flex;
    flex-direction: column;
  }

  .lab__panel {
    height: auto;
    padding: 14px 12px;
  }

  .lab__panel + .lab__panel {
    border-left: 0;
  }

  .lab__panel--customer {
    order: 1;
  }

  .lab__panel--console {
    order: 2;
    padding: 0;
    border-top: 1px solid theme('colors.landing-border');
  }

  .lab__panel--backend {
    order: 3;
    border-top: 1px solid theme('colors.landing-border');
    border-bottom: 0;
  }
}
</style>
