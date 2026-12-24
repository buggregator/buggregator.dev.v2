<script setup lang="ts">
import type { HomeFeatureId } from '~/data/home-features'
import { isTrouble, PICTURE_BARS, PICTURE_COLUMNS, PICTURE_LINES, type Tone } from '~/data/home-pictures'

// A small drawing of one feature, HTML only; its look is `.mini` of the
// design (brand-pages.css).
const props = defineProps<{ feature: HomeFeatureId }>()
const lines = computed(() => PICTURE_LINES[props.feature])
const rows = computed(() => PICTURE_BARS[props.feature])
// `code` is the class of a code box in the book.
const look = (tone?: Tone) => (tone === 'code' ? 'code-c' : tone)
const DAYS = 21
const MISSED_DAY = 17
</script>

<template>
  <div v-if="lines">
    <span v-for="(l, i) in lines" :key="i" class="ln" :class="{ hit: l.isHit }"><span v-for="(p, j) in l.pieces" :key="j" :class="look(p.tone)">{{ p.text }}</span></span>
  </div>
  <div v-else-if="rows">
    <div v-for="(row, i) in rows" :key="i" class="lane">
      <em v-if="row.label">{{ row.label }}</em>
      <span><i v-for="(b, j) in row.bars" :key="j" :class="b.look" :style="{ left: `${b.from}%`, width: `${b.width}%` }" /></span>
    </div>
  </div>
  <div v-else-if="feature === 'metrics'" class="cols">
    <i v-for="(c, i) in PICTURE_COLUMNS" :key="i" :class="{ out: isTrouble(c) }" :style="{ height: `${c}%` }" />
  </div>
  <div v-else-if="feature === 'proxy'" class="way"><b>app</b><i /><b class="hot">6 s</b><i /><b>API</b></div>
  <div v-else-if="feature === 'queues'" class="way"><b class="bad">✕ 1</b><i /><b class="bad">✕ 2</b><i /><b class="good">✓ 3</b></div>
  <div v-else-if="feature === 'email'" class="sheet"><b>Northwind</b>Your payment did not go through<i /></div>
  <div v-else-if="feature === 'htmlPages'" class="sheet"><b>Nightly run</b><i class="ran" />128 passed, 2 failed</div>
  <div v-else-if="feature === 'sms'" class="bubble">Your Northwind code is <span class="hot">482913</span></div>
  <div v-else-if="feature === 'llm'">
    <div class="bubble">Did you take my money?</div>
    <div class="bubble">get_order → payment_failed</div>
  </div>
  <div v-else-if="feature === 'cron'" class="days"><i v-for="day in DAYS" :key="day" :class="{ out: day === MISSED_DAY }" /></div>
</template>

<style scoped>
em {
  font-style: normal;
}
</style>
