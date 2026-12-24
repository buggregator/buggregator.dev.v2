import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { type ElementNode, NodeTypes, type TemplateChildNode } from '@vue/compiler-dom'
import { parse } from 'vue/compiler-sfc'

// Lines of a code box end with a line break in the HTML itself. With only
// `display: block` between them a crawler, an AI agent or the reader mode gets
// «BROADCAST_CONNECTION=reverbREVERB_HOST=127.0.0.1» (#12375).
const app = join(import.meta.dirname, '../app')
const files = readdirSync(app, { recursive: true, encoding: 'utf8' }).filter(f => f.endsWith('.vue'))

const isElement = (n: TemplateChildNode): n is ElementNode => n.type === NodeTypes.ELEMENT
const isRepeated = (n: ElementNode) => n.props.some(p => p.type === NodeTypes.DIRECTIVE && p.name === 'for')
function* elements(nodes: TemplateChildNode[]): Generator<ElementNode> {
  for (const n of nodes) if (isElement(n)) { yield n; yield* elements(n.children) }
}
/** A repeated element with elements inside is a line; one with text alone is a piece of a line. */
const isLine = (n: ElementNode) => ['span', 'div'].includes(n.tag) && isRepeated(n) && n.children.some(isElement)
const endsWithBreak = (n: ElementNode) => /^\{\{\s*'\\n'\s*\}\}$/.test(n.children.at(-1)?.loc.source ?? '')
const template = (file: string) => parse(readFileSync(join(app, file), 'utf8')).descriptor.template?.ast?.children ?? []

test('every line of a code box ends with a line break', () => {
  let count = 0
  for (const file of files) {
    const all = [...elements(template(file))]
    const pre = file.endsWith('CodeRows.vue') ? all : all.filter(n => n.tag === 'pre').flatMap(n => [...elements(n.children)])
    for (const line of pre.filter(isLine)) {
      count++
      assert.ok(endsWithBreak(line), `${file}:${line.loc.start.line} has no {{ '\\n' }} at its end`)
    }
  }
  assert.ok(count >= 8, `only ${count} code boxes found`)
})
