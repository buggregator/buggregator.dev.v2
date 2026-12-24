<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { IDE_ICONS } from './ide-icons'

// A real table; on a phone each row is a block that names both columns. The
// roles are written out: `display: block` would take them away.
const ROWS = [
  { name: 'Good for', server: 'Several apps in any language, or a whole team', trap: 'One PHP project on your machine, with nothing else to start' },
  { name: 'Who starts it', server: 'You, once: a binary or a container', trap: 'The plugin, when the project opens' },
  { name: 'What it needs', server: 'Nothing in your project', trap: '`composer require --dev buggregator/trap` and a PHP interpreter set in the IDE' },
  { name: 'What it takes', server: 'Every type of event Buggregator knows, sorted into projects', trap: 'Dumps, Monolog, Sentry, mails, HTTP dumps, Ray and more' },
  { name: 'The address', server: 'Yours, for example `http://127.0.0.1:8000`', trap: '`http://127.0.0.1:5007`' },
]
</script>

<template>
  <table class="compare" role="table">
    <thead role="rowgroup">
      <tr role="row">
        <td role="cell" />
        <th scope="col" role="columnheader"><FeatureIcon :svg="IDE_ICONS.server" />With your server</th>
        <th scope="col" role="columnheader"><FeatureIcon name="terminal" />With Trap</th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr v-for="row in ROWS" :key="row.name" role="row">
        <th scope="row" role="rowheader">{{ row.name }}</th>
        <td role="cell" data-column="With your server"><CodeWords :text="row.server" /></td>
        <td role="cell" data-column="With Trap"><CodeWords :text="row.trap" /></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.compare {
  width: 100%;
  border-collapse: collapse;
  font-size: 15px;
  line-height: 1.55;
}

.compare :is(th, td) {
  width: 41.5%;
  padding: 16px 20px;
  overflow-wrap: anywhere;
  border-bottom: 1px solid theme('colors.landing-border');
  font-weight: 400;
  text-align: left;
  vertical-align: top;
}

.compare :is(thead td, tbody th) {
  width: 17%;
}

.compare tbody th {
  color: theme('colors.on-dark.secondary');
}

.compare thead :is(th, td) {
  border-bottom: 2px solid theme('colors.landing-border-hover');
}

.compare thead th {
  --icon-size: 20px;

  font-size: 18px;
  font-weight: 600;
}

.compare thead .feature-icon {
  margin-right: 9px;
  vertical-align: -4px;
  color: theme('colors.accent.DEFAULT');
}

@media (max-width: 767px) {
  .compare,
  .compare :is(tbody, tr, tbody th, tbody td) {
    display: block;
    width: auto;
  }

  .compare thead {
    display: none;
  }

  .compare tr {
    padding-bottom: 14px;
    border-bottom: 1px solid theme('colors.landing-border');
  }

  .compare tbody th {
    padding: 18px 0 4px;
    border: 0;
    font-weight: 600;
    color: var(--text);
  }

  .compare tbody td {
    padding: 4px 0;
    border: 0;
  }

  .compare tbody td::before {
    content: attr(data-column);
    display: block;
    font-size: 13px;
    color: theme('colors.accent.hover');
  }
}
</style>
