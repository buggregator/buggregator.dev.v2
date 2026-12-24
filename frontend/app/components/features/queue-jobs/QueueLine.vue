<script setup lang="ts">
import JobTicket from './JobTicket.vue'
import { emptyLine, lineAt, progressAt, workersAt, type QueueRun } from './queue-run'

// The jobs in line and the two workers behind it, at one second of the run.
const props = defineProps<{ run: QueueRun, at: number }>()

const line = computed(() => lineAt(props.run, props.at))
const workers = computed(() => workersAt(props.run, props.at))
</script>

<template>
  <div>
    <div class="queue-line__head"><b>In line</b><span>{{ at.toFixed(1) }} s</span></div>
    <ul v-if="line.length" class="queue-line">
      <li v-for="index in line" :key="index"><JobTicket :index="index" /></li>
    </ul>
    <p v-else class="queue-line queue-line--empty">{{ emptyLine(run, at) }}</p>
    <div class="queue-workers">
      <div v-for="(index, i) in workers" :key="i" class="queue-workers__desk">
        <span>Worker {{ i + 1 }}</span>
        <p v-if="index === null">Free</p>
        <JobTicket v-else :index="index" :progress="progressAt(run.jobs[index]!, at)" />
      </div>
      <div v-if="workers.length < 2" class="queue-workers__desk queue-workers__desk--none"><span>One worker only</span></div>
    </div>
  </div>
</template>

<style scoped>
.queue-line__head {
  display: flex;
  justify-content: space-between;
  font-size: 13.5px;
  line-height: 40px;
}

.queue-line__head b {
  font-weight: 600;
}

.queue-line__head span {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-2);
}

.queue-line {
  display: flex;
  gap: 8px;
  height: 52px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.queue-line li {
  flex: 0 1 158px;
  min-width: 0;
}

.queue-line--empty {
  align-items: center;
  font-size: 14px;
  color: var(--text-3);
}

.queue-workers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.queue-workers__desk {
  height: 104px;
  padding: 10px 12px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--bg);
}

.queue-workers__desk > span {
  display: block;
  margin-bottom: 7px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-2);
}

.queue-workers__desk > p {
  font-size: 14px;
  line-height: 52px;
  color: var(--ok);
}

.queue-workers__desk--none {
  display: grid;
  place-items: center;
  border-style: dashed;
  background: none;
}

.queue-workers__desk--none > span {
  margin: 0;
  color: var(--text-3);
}

@media (max-width: 767px) {
  .queue-line {
    flex-wrap: wrap;
    align-content: flex-start;
    height: 96px;
  }

  .queue-line--empty {
    align-content: center;
  }

  .queue-line li {
    flex: 0 0 calc(50% - 4px);
  }

  .queue-workers__desk {
    height: 94px;
    padding: 8px 9px 10px;
  }

  .queue-workers__desk > p {
    line-height: 44px;
  }
}
</style>
