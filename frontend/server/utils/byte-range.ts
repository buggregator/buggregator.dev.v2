// One byte range of a file from a Range header (RFC 9110 §14.1.2): only the
// first range of a list is served. undefined: no usable range, send the whole
// file; 'unsatisfiable': the range starts past the end (416).
export type ByteRange = { start: number, end: number }

export function parseByteRange(header: string | undefined, size: number): ByteRange | 'unsatisfiable' | undefined {
  const match = /^bytes=(\d*)-(\d*)/.exec((header ?? '').trim())
  if (!match || size <= 0) return undefined
  const [, from, to] = match
  if (from === '' && to === '') return undefined
  if (from === '') {
    // «bytes=-500»: the last 500 bytes.
    const length = Number(to)
    if (length === 0) return 'unsatisfiable'
    return { start: Math.max(0, size - length), end: size - 1 }
  }
  const start = Number(from)
  if (start >= size) return 'unsatisfiable'
  const end = to === '' ? size - 1 : Math.min(Number(to), size - 1)
  if (end < start) return undefined
  return { start, end }
}

export const VIDEO_TYPES: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  jpg: 'image/jpeg',
  vtt: 'text/vtt; charset=utf-8',
}
