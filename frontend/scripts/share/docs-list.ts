// Titles and sections of the docs, read from a copy of github.com/buggregator/docs. Run after a page is added there:
//   node scripts/share/docs-list.ts /path/to/docs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
if (!dir) throw new Error('where are the docs? node scripts/share/docs-list.ts /path/to/docs')
const src = join(dir, 'docs')
const files = (readdirSync(src, { recursive: true }) as string[]).filter(f => f.endsWith('.md') && !/(^|\/)(\.vitepress|node_modules|public)\//.test(f)).sort()

// The menu of the docs: a group is a section, an entry without one has none.
const menu = readFileSync(join(src, '.vitepress/config.mts'), 'utf8').split('sidebar:')[1]!.split('socialLinks')[0]!
const section: Record<string, string> = {}
let group = ''
for (const m of menu.matchAll(/text: '([^']+)',\s*(?:link: '([^']+)'|items:)/g)) {
  if (!m[2]) group = m[1]!
  else section[m[2].replace(/^\/|\/$/g, '')] = group
}

const pages = files.map((f) => {
  const id = f.replace(/\.md$/, '')
  const h1 = /^# (.+)$/m.exec(readFileSync(join(src, f), 'utf8'))?.[1]?.trim()
  if (!h1) throw new Error(`${f} has no title`)
  const [a, b] = h1.split(' — '), of = section[id === 'index' ? '' : id]
  // «Configuration — Database»: the first word is only the section. «Trap — Commands» needs both.
  const isSection = b && ['Configuration', 'Cookbook'].includes(a!)
  return { path: id === 'index' ? '/' : `/${id}.html`, title: isSection ? b : a, ...(b && !isSection ? { sub: b } : {}), ...(of ? { section: of } : {}) }
})
writeFileSync(join(import.meta.dirname, 'docs.json'), `[\n${pages.map(p => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n`)
console.log(`${pages.length} pages of the docs`)
