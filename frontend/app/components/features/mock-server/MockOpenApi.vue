<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import StatusCode from '~/components/features/page/StatusCode.vue'
import { SPEC_HEAD, SPEC_OPERATIONS } from '~/data/mock-demo'
import { yamlPieces } from '~/shared/lib/mock/pieces'

// An OpenAPI file and the four rules its import made in 2.23.0. The chosen
// rule marks its part of the file and shows its answer.
const chosen = ref('get')

const HEAD = yamlPieces(SPEC_HEAD)
const PARTS = SPEC_OPERATIONS.map(({ id, spec }) => ({ id, pieces: yamlPieces(spec) }))

const IMPORT = `# or on the page: Import OpenAPI, from text, a file or an address
$ curl -s 127.0.0.1:8000/api/mocks/import/openapi \\
  -H 'Content-Type: application/json' \\
  -d "$(jq -n --rawfile spec delivery.yaml '{spec: $spec}')"

# {"group": "openapi:Delivery API", "rules": [4 rules], "skipped": []}`
</script>

<template>
  <div class="openapi">
    <!-- eslint-disable-next-line vuejs-accessibility/no-noninteractive-tabindex -->
    <pre class="openapi__file" tabindex="0" role="region" aria-label="OpenAPI file"><span class="openapi__part"><span v-for="(piece, i) in HEAD" :key="i" :class="{ openapi__key: piece.isKey }">{{ piece.text }}</span>{{ '\n' }}</span><span v-for="part in PARTS" :key="part.id" class="openapi__part" :class="{ 'openapi__part--on': chosen === part.id }"><span v-for="(piece, i) in part.pieces" :key="i" :class="{ openapi__key: piece.isKey }">{{ piece.text }}</span>{{ '\n' }}</span></pre>
    <div class="openapi__side">
      <div class="openapi__rules" role="group" aria-label="Rules from the file">
        <button v-for="rule in SPEC_OPERATIONS" :key="rule.id" type="button" :aria-pressed="chosen === rule.id" @click="chosen = rule.id">
          <span class="openapi__rule"><em>{{ rule.method }}</em>{{ rule.path }}<StatusCode class="openapi__status" :status="rule.status" /></span>
          <span class="openapi__note">{{ rule.note }}</span>
          <span v-if="chosen === rule.id" class="openapi__answer"><i>{{ rule.curl }}</i><CodeText :code="rule.answer" lang="json" /></span>
        </button>
      </div>
      <CodeTabs :tabs="[{ id: 'import', label: 'Import', code: IMPORT }]" label="Import the file" />
    </div>
  </div>
</template>

<style scoped>
.openapi {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  align-items: start;
}

.openapi__file {
  margin: 0;
  padding: 18px;
  overflow-x: auto;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.62;
  color: theme('colors.code.text');
}

.openapi__part {
  display: block;
  width: max-content;
  min-width: calc(100% + 20px);
  margin: 0 -10px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 6px;
}

.openapi__part--on {
  background: var(--info-bg);
}

.openapi__key {
  color: theme('colors.code.keyword');
}

.openapi__side,
.openapi__rules {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.openapi__rules button {
  padding: 12px 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  text-align: left;
}

.openapi__rules button:hover {
  background: theme('colors.landing-elevated');
}

.openapi__rules button[aria-pressed="true"] {
  border-color: transparent;
  background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 20px) no-repeat, var(--info-bg);
}

.openapi__rules button:focus-visible,
.openapi__file:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.openapi__rule {
  display: flex;
  gap: 9px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

.openapi__rule em {
  padding: 1px 6px;
  border-radius: 4px;
  background: theme('colors.landing-elevated');
  box-shadow: inset 0 0 0 1px theme('colors.landing-border-hover');
  font-size: 12px;
  font-style: normal;
  font-weight: 600;
}

.openapi__status {
  align-self: center;
  margin-left: auto;
  font-size: 12.5px;
  line-height: 20px;
}

.openapi__note {
  display: block;
  margin-top: 3px;
  font-size: 14px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.openapi__answer {
  display: block;
  padding-top: 9px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.55;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.openapi__answer i {
  display: block;
  font-style: normal;
  color: theme('colors.code.comment');
}

@media (max-width: 899px) {
  .openapi {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .openapi__file {
    padding: 14px;
    font-size: 12px;
  }
}
</style>
