// Samples of /features/mock-server cut into pieces for colouring. Joined, the
// pieces are the text itself; they are drawn as text, never as HTML.

/** Where a part of a template or its answer comes from. */
export type SourceKind = 'call' | 'fake' | 'loop'
export type SourcePiece = { text: string, kind?: SourceKind }

const kindOf = (action: string): SourceKind =>
  /^\{\{ fake /.test(action) ? 'fake' : /^\{\{ path /.test(action) ? 'call' : 'loop'

/** A template: every `{{ … }}` by what it does. */
export function templatePieces(template: string): SourcePiece[] {
  return template.split(/(\{\{ .+? \}\})/).filter(Boolean)
    .map(text => text.startsWith('{{ ') ? { text, kind: kindOf(text) } : { text })
}

export type MadeUpOrder = { customer: string, city: string, prices: number[] }

/** The answer the template gives for `id`, with the values the server made up. */
export function orderPieces(id: string, { customer, city, prices }: MadeUpOrder): SourcePiece[] {
  const items = prices.flatMap((price, i): SourcePiece[] => [
    { text: `${i ? ',' : ''}\n    {"sku": ` },
    { text: String(101 + i), kind: 'loop' },
    { text: ', "price": ' },
    { text: String(price), kind: 'fake' },
    { text: '}' },
  ])
  return [
    { text: '{\n  "id": ' },
    { text: JSON.stringify(id), kind: 'call' },
    { text: ',\n  "customer": ' },
    { text: JSON.stringify(customer), kind: 'fake' },
    { text: ',\n  "city": ' },
    { text: JSON.stringify(city), kind: 'fake' },
    { text: ',\n  "items": [' },
    ...items,
    { text: '\n  ]\n}' },
  ]
}

export type KeyPiece = { text: string, isKey?: boolean }

/** YAML with its keys apart: `/parcels/{id}` and `"200"` are keys too. */
export function yamlPieces(yaml: string): KeyPiece[] {
  return yaml.split(/((?<=^ *)[\w/{}"-]+(?=:))/m).filter(Boolean)
    .map(text => /^[\w/{}"-]+$/.test(text) ? { text, isKey: true } : { text })
}

export type MarkPiece = { text: string, isMarked?: boolean }

/** «[[PUT]] /orders» → PUT marked, the rest plain. */
export function markedPieces(text: string): MarkPiece[] {
  return text.split(/(\[\[.+?\]\])/).filter(Boolean)
    .map(part => part.startsWith('[[') ? { text: part.slice(2, -2), isMarked: true } : { text: part })
}
