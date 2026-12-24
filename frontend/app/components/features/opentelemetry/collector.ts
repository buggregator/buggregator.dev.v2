// The Collector with one more exporter: its config and the drawing next to it.
import { SIGNALS, type Signal } from './otlp-path.ts'

export type CollectorSetup = Record<Signal, boolean> & {
  // Into project «shop».
  hasProject: boolean
  // Older versions know the exporter only as `otlphttp`.
  isOld: boolean
}
export type ConfigLine = { text: string, isAdded?: boolean }

export const FIRST_COLLECTOR: CollectorSetup = { traces: true, logs: true, metrics: true, hasProject: false, isOld: false }

/** The lines of the config; the ones to add are marked. */
export function collectorConfig(setup: CollectorSetup): ConfigLine[] {
  const type = setup.isOld ? 'otlphttp' : 'otlp_http'
  const name = `${type}/buggregator`
  const added = [
    `  ${name}:`,
    '    endpoint: http://buggregator:8000',
    ...(setup.hasProject ? ['    headers:', '      X-Buggregator-Project: shop'] : []),
  ]
  return [
    ...['exporters:', `  ${type}/backend:`, '    endpoint: https://otel.northwind.example'].map(text => ({ text })),
    ...added.map(text => ({ text, isAdded: true })),
    ...['', 'service:', '  pipelines:'].map(text => ({ text })),
    ...SIGNALS.flatMap(signal => [
      { text: `    ${signal}:` },
      { text: '      receivers: [otlp]' },
      setup[signal]
        ? { text: `      exporters: [${type}/backend, ${name}]`, isAdded: true }
        : { text: `      exporters: [${type}/backend]` },
    ]),
  ]
}

/** What stands in the Buggregator box. */
export function copyWords(setup: CollectorSetup): string[] {
  const on = SIGNALS.filter(signal => setup[signal])
  if (!on.length) return ['gets nothing']
  const got = on.length === SIGNALS.length ? 'gets a copy' : on.join(', ')
  return setup.hasProject ? [got, 'project: shop'] : [got]
}

export type DrawnBox = { x: number, y: number, width: number, height: number, title: string, lines: string[], isOurs?: boolean }
export type DrawnLine = { signal: Signal, d: string, isCopy?: boolean }
export type Drawing = { viewBox: string, boxes: DrawnBox[], lines: DrawnLine[] }

/** The drawing for a wide screen, left to right. */
export function wideDrawing(words: string[]): Drawing {
  return {
    viewBox: '0 0 600 272',
    boxes: [
      { x: 1, y: 60, width: 118, height: 150, title: 'Your services', lines: ['gateway', 'checkout', 'payments'] },
      { x: 210, y: 80, width: 126, height: 110, title: 'Collector', lines: ['as it is today'] },
      { x: 440, y: 12, width: 158, height: 96, title: 'Your backend', lines: ['gets all it got'] },
      { x: 440, y: 164, width: 158, height: 96, title: 'Buggregator', lines: words, isOurs: true },
    ],
    lines: SIGNALS.flatMap((signal, i) => {
      const y = 117 + i * 18
      const toEnd = (end: number) => `M336 ${y} C 390 ${y}, 390 ${end}, 440 ${end}`
      return [{ signal, d: `M119 ${y} H210` }, { signal, d: toEnd(42 + i * 18) }, { signal, d: toEnd(194 + i * 18), isCopy: true }]
    }),
  }
}

/** The one for a phone, top to bottom: its text stays readable. */
export function tallDrawing(words: string[]): Drawing {
  return {
    viewBox: '0 0 358 372',
    boxes: [
      { x: 60, y: 1, width: 238, height: 68, title: 'Your services', lines: ['gateway, checkout, payments'] },
      { x: 94, y: 130, width: 170, height: 68, title: 'Collector', lines: ['as it is today'] },
      { x: 1, y: 268, width: 168, height: 94, title: 'Your backend', lines: ['gets all it got'] },
      { x: 189, y: 268, width: 168, height: 94, title: 'Buggregator', lines: words, isOurs: true },
    ],
    lines: SIGNALS.flatMap((signal, i) => {
      const x = 161 + i * 18
      const toEnd = (end: number) => `M${x} 198 C ${x} 235, ${end} 230, ${end} 268`
      return [{ signal, d: `M${x} 69 V130` }, { signal, d: toEnd(67 + i * 18) }, { signal, d: toEnd(255 + i * 18), isCopy: true }]
    }),
  }
}
