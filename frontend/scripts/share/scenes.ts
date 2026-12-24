// Four drawings made for the share pictures only: on the site the demo beside the picture says what the page is about,
// here the drawing is alone. Same parts, same lines. Drawn round their own middle, seen from y -150 to 130.
import { createRequire } from 'node:module'

const { at, bug } = createRequire(import.meta.url)('../brand/brand.cjs')
type Tone = Record<'bg' | 'fg' | 'brace' | 'bug' | 'hotBrace' | 'hot' | 'panel' | 'line', string>
type Draw = (t: Tone) => string

const line = (d: string, c: string, w: number, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const beetle = (x: number, y: number, size: number, c: string, t: Tone, a = 0): string => at(x, y, size / 200, bug(c, t.bg), a)
const faint = (o: number, body: string) => `<g opacity="${o}">${body}</g>`

const letter = (x: number, y: number, k: number, c: string, t: Tone, w: number, a = 0): string => at(x, y, k,
  line('M-102-66H102V12C102 46 82 66 48 66H-48C-82 66-102 46-102 12Z', c, w / k, t.bg) + line('m-68-32 68 48 68-48', t.bug, (w - 1) / k), a)

const phone = (x: number, t: Tone, c: string, w: number, body = '') => `<g transform="translate(${x})">${line('M-92 170V-112Q-92-140-64-140H64Q92-140 92-112V170', c, w, t.bg)}${line('M-20-116H20', c, w)}${body}</g>`
const said = (x: number, y: number, wide: number, side: 1 | -1, c: string, body = '') => `<g transform="translate(${x} ${y})"><path transform="scale(${side} 1)" d="M${-wide / 2}-27H${wide / 2}V4Q${wide / 2} 27 ${wide / 2 - 24} 27H${-wide / 2 + 24}L${-wide / 2 + 4} 45V24Q${-wide / 2} 18 ${-wide / 2} 8Z" fill="${c}"/>${body}</g>`

export const SHARE_SCENES: Record<string, Draw> = {
  // A letter that came, among others.
  email: t => [-1, 1].map(m => faint(.3, letter(m * 500, 14, .72, t.brace, t, 7, m * 9)) + faint(.65, letter(m * 296, -4, .98, t.brace, t, 8, m * -6))).join('')
    + letter(0, 0, 1.52, t.hotBrace, t, 11) + beetle(158, -88, 104, t.hot, t, 14),

  // The message on a phone.
  sms: t => [-1, 1].map(m => faint(.3, phone(m * 470, t, t.brace, 7, said(-8, -50, 116, 1, t.brace))) + faint(.6, phone(m * 246, t, t.brace, 8, said(8, -50, 116, -1, t.brace) + said(-8, 38, 116, 1, t.brace)))).join('')
    + phone(0, t, t.hotBrace, 11, said(-10, -58, 124, 1, t.brace) + beetle(0, 50, 118, t.hot, t)),

  // The IDE: files, code, and the panel on the right.
  jetbrains: (t) => {
    const row = (x: number, y: number, w: number, c: string) => line(`M${x} ${y}h${w}`, c, 13)
    return line('M-330-128H330V130H-330Z', t.brace, 9, t.panel) + line('M-330-84H330', t.brace, 6) + [-300, -272, -244].map(x => `<circle cx="${x}" cy="-106" r="7" fill="${t.brace}"/>`).join('') + line('M-196-84V130M72-84V130', t.brace, 6)
      + [70, 50, 78, 44, 62].map((w, i) => row(-304, -52 + i * 38, w, t.brace)).join('')
      + [[-164, 96], [-132, 140], [-132, 82], [-132, 150], [-164, 60]].map(([x, w], i) => row(x!, -52 + i * 38, w!, i === 2 ? t.hotBrace : t.bug)).join('')
      + beetle(201, 14, 156, t.hot, t)
  },

  // A run of tests: done, done, one failed.
  testing: (t) => {
    const list = (x: number, wide: number[], hot: number) => wide.map((w, i) => {
      const y = -110 + i * 66
      return (i === hot ? beetle(x, y, 78, t.hot, t) : line(`M${x - 17} ${y}l13 14 24-28`, t.hotBrace, 12)) + line(`M${x + 66} ${y}h${w}`, i === hot ? t.hot : t.brace, 17)
    }).join('')
    return list(-150, [250, 180, 286, 214], 2) + faint(.35, list(-610, [230, 290, 170, 250], -1) + list(330, [210, 260, 240, 180], -1))
  },
}
