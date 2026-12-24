<script setup lang="ts">
import { CSP_ICONS } from '~/components/features/csp-reports/csp-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CSP_STAIR, STAIR_LABELS } from '~/data/csp-demo'

// Five versions of one policy: what was added and the reports still left.
</script>

<template>
  <ol class="csp-stair">
    <li v-for="step in CSP_STAIR" :key="step.title">
      <p class="csp-stair__count">{{ step.left.length }}<small>{{ step.left.length === 1 ? 'report' : 'reports' }}</small></p>
      <div class="csp-stair__stack">
        <span v-for="part in step.left" :key="part" :class="{ 'csp-stair__stranger': part === 'spy' }">
          <FeatureIcon v-if="part === 'spy'" :svg="CSP_ICONS.blocked" />{{ STAIR_LABELS[part] }}
        </span>
      </div>
      <div class="csp-stair__change">
        <h3>{{ step.title }}</h3>
        <code>{{ step.add }}</code>
        <p v-if="step.text">{{ step.text }}</p>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.csp-stair {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  align-items: end;
  margin: 40px 0 0;
  padding: 0;
  list-style: none;
}

.csp-stair li {
  display: grid;
  gap: 12px;
  align-content: end;
}

.csp-stair__count {
  font-size: 40px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.csp-stair__count small {
  margin-left: 7px;
  font-size: 15px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.csp-stair__stack {
  display: grid;
  gap: 5px;
}

.csp-stair__stack > span {
  --icon-size: 15px;

  display: flex;
  gap: 7px;
  align-items: center;
  min-width: 0;
  padding: 7px 10px;
  overflow: hidden;
  border-radius: 6px;
  background: #274b72;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
}

.csp-stair__stack > .csp-stair__stranger {
  background: rgba(251, 113, 133, 0.16);
  box-shadow: inset 0 0 0 1.5px #fb7185;
  color: #fecdd3;
}

.csp-stair__change {
  min-height: 178px;
  padding-top: 14px;
  border-top: 2px solid theme('colors.landing-border-hover');
}

.csp-stair__change h3 {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.csp-stair__change code {
  display: block;
  margin-top: 8px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.6;
  color: #4ade80;
  overflow-wrap: anywhere;
}

.csp-stair__change p {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 899px) {
  .csp-stair {
    grid-template-columns: minmax(0, 1fr);
    gap: 26px;
  }

  .csp-stair li {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: stretch;
  }

  .csp-stair__change {
    order: -1;
    min-height: 0;
    padding: 0;
    border: 0;
  }

  .csp-stair__stack {
    display: flex;
    flex-wrap: wrap;
  }
}
</style>
