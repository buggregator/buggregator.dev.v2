<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import PhpLine from './PhpLine.vue'
import { XDEBUG_ICONS } from './icons'
import { euros, ROWS, sumPasses, totalOf } from './reference'

// The second loop pass by pass, as it was written and with `unset($price)`.
const FIRST_LOOP = ['foreach ($prices as &$price) {', '    $price = $this->cents($price);', '}']
const SECOND_LOOP = ['foreach ($prices as $price) {', '    $total += $price;', '}']
const cents = ROWS.map(row => row.cents)

const versions = [
  { title: 'As it was written', isFixed: false, line: '' },
  { title: 'With one more line', isFixed: true, line: 'unset($price);' },
].map((version) => {
  const passes = sumPasses(cents, version.isFixed)
  return { ...version, passes, total: euros(totalOf(passes)), code: [...FIRST_LOOP, version.line, ...SECOND_LOOP] }
})
</script>

<template>
  <div class="loops">
    <article v-for="version in versions" :key="version.title" class="loops__version">
      <header>
        <h3>{{ version.title }}</h3>
        <b :class="{ 'loops__total--right': version.isFixed }"><FeatureIcon :name="version.isFixed ? 'check' : 'alert'" />{{ version.total }}</b>
      </header>
      <pre class="loops__code"><span v-for="(line, i) in version.code" :key="i" :class="{ 'loops__new-line': line && line === version.line }"><PhpLine :text="line" /></span></pre>
      <ol class="loops__passes">
        <li v-for="(pass, i) in version.passes" :key="i">
          <p><b>Row {{ i + 1 }}</b> adds {{ euros(pass.added) }}{{ pass.added === cents[i] ? '' : `, not ${euros(cents[i]!)}` }}</p>
          <ul>
            <li v-for="(row, n) in ROWS" :key="row.name" :class="{ 'loops__row--read': n === i, 'loops__row--wrong': pass.prices[n] !== row.cents }">
              <FeatureIcon :svg="XDEBUG_ICONS[row.icon]" /><b>{{ row.name }}</b><span>{{ euros(pass.prices[n]!) }}</span>
            </li>
          </ul>
        </li>
      </ol>
    </article>
  </div>
</template>

<style scoped>
.loops {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.loops__version {
  padding: 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.loops__version header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.loops__version h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.loops__version header b {
  --icon-size: 20px;

  display: flex;
  gap: 7px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 18px;
  font-weight: 500;
  color: theme('colors.err.DEFAULT');
}

.loops__version header .loops__total--right {
  color: theme('colors.ok.DEFAULT');
}

.loops__code {
  margin: 0;
  padding: 18px 0;
  overflow-x: auto;
  border-radius: 10px;
  background: theme('colors.code.bg');
  font-size: 13px;
  line-height: 22px;
  color: theme('colors.code.text');
}

.loops__code > span {
  display: block;
  min-width: max-content;
  padding: 0 18px;
}

.loops__code .loops__new-line {
  background: rgba(74, 222, 128, 0.16);
}

.loops__passes,
.loops__passes ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.loops__passes > li {
  margin-top: 16px;
}

.loops__passes p {
  margin-bottom: 8px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.loops__passes p b {
  font-weight: 600;
  color: #fff;
}

.loops__passes ul {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.loops__passes ul li {
  --icon-size: 24px;

  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0 9px;
  align-items: center;
  padding: 9px 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 9px;
  background: theme('colors.landing-base');
}

.loops__passes .feature-icon {
  grid-row: 1 / 3;
}

.loops__passes ul b {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
}

.loops__passes ul span:last-child {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: theme('colors.on-dark.secondary');
}

.loops__passes ul .loops__row--wrong {
  border-color: rgba(251, 113, 133, 0.5);
  background: rgba(251, 113, 133, 0.12);
  color: #fecdd3;
}

.loops__passes ul .loops__row--wrong span:last-child {
  color: #fda4af;
}

.loops__passes ul .loops__row--read {
  border-color: theme('colors.accent.DEFAULT');
  box-shadow: 0 0 0 1px theme('colors.accent.DEFAULT');
}

@media (max-width: 899px) {
  .loops {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .loops__version {
    padding: 16px;
  }

  .loops__code {
    font-size: 12px;
  }

  .loops__passes ul li {
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
    padding: 9px;
  }

  .loops__passes .feature-icon {
    grid-row: auto;
  }
}
</style>
