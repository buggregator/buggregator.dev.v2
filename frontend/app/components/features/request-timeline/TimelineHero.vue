<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import ItemDetail from './ItemDetail.vue'
import LoadControls from './LoadControls.vue'
import OrderCode from './OrderCode.vue'
import RequestCost from './RequestCost.vue'
import RequestItems from './RequestItems.vue'
import TimeLanes from './TimeLanes.vue'
import { codeLines, formatMs, hintFor } from './orders-page'
import { useOrdersRequest } from './useOrdersRequest'

// The hero of /features/request-timeline: the Request tab of one page of
// orders; the slider turns one line of code into up to 200 queries.
const { load, request, lanes, selected, pick } = useOrdersRequest()
const hint = computed(() => hintFor(load))
const code = computed(() => codeLines(load))

const list = ref<InstanceType<typeof RequestItems> | null>(null)
function onPickBar(id: string) {
  pick(id)
  list.value?.focus(id)
}
</script>

<template>
  <section class="timeline-hero">
    <div class="timeline-hero__wrap">
      <FeatureIntro
        feature="requestTimeline"
        layout="row"
        title="Everything one request did, on one scale"
        text="Queries, cache, calls, logs and jobs, each at the moment it happened. Move the slider and watch one line of code turn into 200 queries."
      />

      <div class="request">
        <LoadControls v-model:orders="load.orders" v-model:query-ms="load.queryMs" v-model:is-eager="load.isEager" />
        <div class="request__body">
          <div class="request__time">
            <div class="request__head">
              <h2>GET /admin/orders</h2>
              <p><b>{{ request.queryCount }} queries · {{ formatMs(request.queriesMs) }}</b><span>2 cache calls</span><span>1 outgoing call</span><span>2 logs</span><span>1 job</span></p>
            </div>
            <div class="hint" :class="{ 'hint--repeat': hint.kind === 'repeat' }">
              <template v-if="hint.kind === 'repeat'">
                <span class="hint__tag">N+1</span>
                <p><b>{{ load.orders }} identical queries</b> {{ hint.text }} <code>app/Http/Controllers/Admin/OrderController.php:31</code>. Load them in one query (eager loading).</p>
              </template>
              <p v-else>{{ hint.text }}</p>
            </div>
            <TimeLanes :lanes="lanes" :end-ms="request.totalMs" :selected-id="selected.id" is-pickable @pick="onPickBar" />
            <RequestItems ref="list" :items="request.items" :selected-id="selected.id" @pick="pick" />
          </div>
          <div class="request__side">
            <RequestCost :load="load" />
            <OrderCode :lines="code" />
            <ItemDetail :item="selected" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.timeline-hero {
  --title-width: 20em;

  padding: 108px 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.timeline-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.request {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.request__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 420px;
}

.request__time {
  min-width: 0;
  border-right: 1px solid #374151;
}

.request__head {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  align-items: baseline;
  padding: 14px 20px 12px;
}

.request__head h2 {
  flex: none;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
}

.request__head p {
  display: flex;
  flex-wrap: wrap;
  gap: 0 16px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #cbd5e1;
}

.request__head b {
  font-weight: 500;
  color: #fff;
}

.hint {
  display: flex;
  gap: 4px 10px;
  align-items: center;
  min-height: 62px;
  padding: 9px 20px;
  border: solid #374151;
  border-width: 1px 0;
  font-size: 14px;
  line-height: 1.5;
  color: #cbd5e1;
}

.hint--repeat {
  border-color: #57471d;
  background: #2a2516;
  color: #fde68a;
}

.hint__tag {
  flex: none;
  padding: 0 6px;
  border-radius: 4px;
  background: #fbbf24;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
  color: #1f1703;
}

.hint b {
  color: #fff;
}

.hint code {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: #fff;
}

.request__side {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #141c2b;
}

.request__side :deep(h3) {
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.35;
  color: #aab2bf;
}

@media (max-width: 1199px) {
  .request__body {
    grid-template-columns: minmax(0, 1fr) 372px;
  }

  /* The N+1 hint takes three lines here: the page must not jump at the fifth order. */
  .hint {
    min-height: 83px;
  }
}

@media (max-width: 999px) {
  .request__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .request__time {
    border-right: 0;
  }

  .request__side {
    border-top: 1px solid #374151;
  }
}

@media (max-width: 767px) {
  .timeline-hero {
    padding-top: 92px;
  }

  .timeline-hero__wrap {
    padding: 0 16px;
  }
}

@media (max-width: 639px) {
  .request__head,
  .hint {
    padding-right: 14px;
    padding-left: 14px;
  }

  .hint {
    min-height: 104px;
  }
}
</style>
