// Stencil letters of the aeroplane on the 404 page: strokes with the bridges a
// real stencil needs. A letter is 20 × 28; only the letters the machine wears.
const GLYPHS: Record<string, string> = {
  A: 'M3 28V10A7 7 0 0 1 8.5 3.2M11.5 3.2A7 7 0 0 1 17 10V28M8 18H12',
  B: 'M3 0V28M8.5 3H11A5.3 5.3 0 0 1 11 13.6H8.5M8.5 14.4H11.5A5.3 5.3 0 0 1 11.5 25H8.5',
  E: 'M3 0V28M8.5 3H18M8.5 14H16M8.5 25H18',
  G: 'M17 8.5A7 7 0 0 0 11.5 3.2M8.5 3.2A7 7 0 0 0 3 10V18A7 7 0 0 0 8.5 24.8M11.5 24.8A7 7 0 0 0 17 18V15.5H11',
  N: 'M3 0V28M17 0V28M7.5 5L12.5 23',
  O: 'M8.5 3.2A7 7 0 0 0 3 10V18A7 7 0 0 0 8.5 24.8M11.5 3.2A7 7 0 0 1 17 10V18A7 7 0 0 1 11.5 24.8',
  R: 'M3 0V28M8.5 3H11.5A5.5 5.5 0 0 1 11.5 14H8.5M10.5 17.5L16.5 28',
  S: 'M16.5 7.5A6.5 5 0 0 0 11.5 3.1M8.5 3.1Q3.5 4 3.5 8.5Q3.5 12.3 10 14Q16.5 15.7 16.5 19.5Q16.5 24 11.5 24.9M8.5 24.9A6.5 5 0 0 1 3.5 20.5',
  T: 'M0 3H20M10 8.5V28',
  U: 'M3 0V18A7 7 0 0 0 8.5 24.8M11.5 24.8A7 7 0 0 0 17 18V0',
  0: 'M8.5 3.2A7 7 0 0 0 3 10V18A7 7 0 0 0 8.5 24.8M11.5 3.2A7 7 0 0 1 17 10V18A7 7 0 0 1 11.5 24.8',
  4: 'M10.5 0L3 18H20M14.5 9V13M14.5 22V28',
}
const STEP = 25

/** The letters of `text` with their places, and the width of the line. */
export function stencil(text: string) {
  const letters = [...text].flatMap((c, i) => (GLYPHS[c] ? [{ d: GLYPHS[c], x: i * STEP }] : []))
  return { letters, width: text.length * STEP - (STEP - 20) }
}
