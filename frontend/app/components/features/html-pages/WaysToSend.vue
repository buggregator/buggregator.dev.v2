<script setup lang="ts">
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// How a page gets in, and in which project it lands. Run against server
// 2.23.0 (#12111), but for the cron line itself and the Blade view.
const WAYS: CodeTab[] = [
  {
    id: 'cron',
    label: 'cron',
    lang: 'sh',
    code: `# every night at two: write the page, send the page
0 2 * * *  cd /srv/shop && ./stock-report > stock.html && \\
  curl -s http://127.0.0.1:8000/html/northwind \\
  -H 'Content-Type: text/html' --data-binary @stock.html`,
  },
  {
    id: 'php',
    label: 'PHP',
    lang: 'php',
    code: `// no package: PHP can send it by itself
file_get_contents('http://127.0.0.1:8000/html/northwind', false,
    stream_context_create(['http' => [
        'method'  => 'POST',
        'header'  => 'Content-Type: text/html; charset=utf-8',
        'content' => view('reports.stock', $data)->render(),
    ]]));`,
  },
  {
    id: 'node',
    label: 'Node.js',
    lang: 'js',
    code: `await fetch('http://127.0.0.1:8000/html/northwind', {
  method: 'POST',
  headers: { 'Content-Type': 'text/html; charset=utf-8' },
  body: await readFile('stock.html'),
})`,
  },
  {
    id: 'python',
    label: 'Python',
    lang: 'python',
    code: `requests.post(
    "http://127.0.0.1:8000/html/northwind",
    data=open("stock.html", "rb"),
    headers={"Content-Type": "text/html; charset=utf-8"},
)`,
  },
  {
    id: 'json',
    label: 'Title apart',
    lang: 'sh',
    code: `# the title apart from the page: send JSON, with its content type
$ curl -s http://127.0.0.1:8000/html/northwind \\
  -H 'Content-Type: application/json' \\
  -d '{"title": "Stock at night", "html": "<h1>2 of 5 run low</h1>"}'`,
  },
]

const ADDRESSES = [
  { address: 'http://127.0.0.1:8000/html', project: 'default' },
  { address: 'http://127.0.0.1:8000/html/northwind', project: 'northwind' },
  { address: 'http://html@127.0.0.1:8000', project: 'default' },
  { address: 'http://html:northwind@127.0.0.1:8000', project: 'northwind' },
]
</script>

<template>
  <div class="ways">
    <div>
      <h3>From your code, or from cron</h3>
      <CodeTabs :tabs="WAYS" label="Ways to send" />
    </div>
    <div>
      <h3>Where it lands</h3>
      <ul class="ways__addresses">
        <li v-for="{ address, project } in ADDRESSES" :key="address"><code>{{ address }}</code><span>project {{ project }}</span></li>
      </ul>
      <p class="ways__note">
        Up to 1 MB a page. Over 32 KB the feed shows its text instead of a picture.
        Pages sent with <code>ray()->html()</code> are shown too, without their scripts.
      </p>
    </div>
  </div>
</template>

<style scoped>
.ways {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.ways h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.ways code {
  font-family: "JetBrains Mono", monospace;
}

.ways__addresses {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  list-style: none;
}

.ways__addresses li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 120px;
  gap: 14px;
  align-items: center;
  padding: 13px 16px;
}

.ways__addresses li + li {
  border-top: 1px solid theme('colors.landing-border');
}

.ways__addresses code {
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.ways__addresses span {
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.ways__note {
  margin-top: 16px;
  font-size: 14.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.ways__note code {
  font-size: 0.92em;
}

@media (max-width: 899px) {
  .ways {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .ways__addresses li {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
  }
}
</style>
