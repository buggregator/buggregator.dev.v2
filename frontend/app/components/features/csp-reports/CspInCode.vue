<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import CodeText from '~/components/ui/CodeText.vue'
import { CART_SCRIPT } from '~/data/csp-demo'

// The header an app sends, next to the report it brings and the line that
// report names. The fields are those of server 2.23.0 (#12113).
const SEND: CodeTab[] = [
  {
    id: 'nginx',
    label: 'nginx',
    lang: 'sh',
    code: `add_header Content-Security-Policy-Report-Only
  "default-src 'self' 'report-sample'; report-uri http://localhost:8000/csp/shop" always;`,
  },
  {
    id: 'php',
    label: 'PHP',
    lang: 'php',
    code: `header("Content-Security-Policy-Report-Only: "
    . "default-src 'self' 'report-sample'; "
    . "report-uri http://localhost:8000/csp/shop");`,
  },
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'env',
    code: `# .env, with spatie/laravel-csp
CSP_REPORT_URI=http://localhost:8000/csp/shop

# Report only: in config/csp.php, move your presets
# from presets to report_only_presets`,
  },
  {
    id: 'express',
    label: 'Express',
    lang: 'js',
    code: `app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy-Report-Only',
    "default-src 'self' 'report-sample'; " +
    "report-uri http://localhost:8000/csp/shop")
  next()
})`,
  },
  {
    id: 'curl',
    label: 'curl',
    lang: 'sh',
    code: `$ curl http://localhost:8000/csp/shop \\
  -H 'Content-Type: application/csp-report' \\
  -d '{"csp-report": {
        "document-uri": "https://shop.example/checkout",
        "effective-directive": "script-src-elem",
        "blocked-uri": "https://js.payments.example/v3",
        "disposition": "report"}}'
# {"status":true}`,
  },
]

const SOURCE = [
  { line: 15, code: '<iframe src="https://pay.payments.example/card">' },
  { line: 16, code: `<script>${CART_SCRIPT}`, isBlocked: true },
  { line: 17, code: '<script src="https://stat-cnt.example/t.js">' },
]

const REPORT = [
  { name: 'Page', value: 'shop.northwind.example/checkout' },
  { name: 'Directive', value: 'script-src-elem' },
  { name: 'Blocked', value: 'inline' },
  { name: 'Source', value: 'checkout:16' },
  { name: 'Sample', value: CART_SCRIPT },
  { name: 'Policy', value: 'default-src \'self\' \'report-sample\'; report-uri …' },
]
</script>

<template>
  <div class="csp-code">
    <div>
      <h3>Your app sends one header</h3>
      <CodeTabs :tabs="SEND" label="Ways to set the header" />
      <pre class="csp-code__source"><span v-for="row in SOURCE" :key="row.line" :class="{ 'csp-code__blocked': row.isBlocked }"><i>{{ row.line }}</i><CodeText :code="row.code" lang="js" />{{ '\n' }}</span></pre>
    </div>
    <div>
      <h3>Buggregator shows</h3>
      <div class="csp-code__report">
        <p>script-src-elem blocked inline<span>report-only</span></p>
        <dl>
          <div v-for="field in REPORT" :key="field.name">
            <dt>{{ field.name }}</dt>
            <dd :class="{ 'csp-code__sample': field.name === 'Sample' }">{{ field.value }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>

<style scoped>
.csp-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 36px;
}

.csp-code h3 {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.csp-code__source {
  margin: 16px 0 0;
  padding: 12px 0;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  color: theme('colors.code.text');
}

.csp-code__source > span {
  display: block;
  padding: 0 18px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.csp-code__source i {
  display: inline-block;
  width: 28px;
  font-style: normal;
  color: theme('colors.code.comment');
}

.csp-code__source .csp-code__blocked,
.csp-code__blocked i {
  color: var(--text);
}

.csp-code__source .csp-code__blocked {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.csp-code__report {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.csp-code__report p {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

.csp-code__report p span {
  padding: 2px 7px;
  border: 1px solid var(--info-line);
  border-radius: 4px;
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  color: theme('colors.accent.hover');
}

.csp-code__report dl {
  margin: 0;
}

.csp-code__report dl > div {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr);
  gap: 14px;
  padding: 10px 18px;
  border-bottom: 1px solid theme('colors.landing-border-subtle');
  font-size: 14px;
  line-height: 1.6;
}

.csp-code__report dl > div:last-child {
  border-bottom: 0;
}

.csp-code__report dt {
  color: theme('colors.on-dark.secondary');
}

.csp-code__report dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.csp-code__report .csp-code__sample {
  color: theme('colors.code.string');
}

@media (max-width: 899px) {
  .csp-code {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .csp-code__source {
    font-size: 12px;
  }

  .csp-code__source span {
    padding: 0 14px;
  }
}
</style>
