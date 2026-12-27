// The .vtt files of a video (frontend/videos/) as text for its tip page.
// Pure functions only, so `node --test` can run them.
import type { VideoChapter } from '../../app/data/feature-videos.ts'

export interface Cue {
  /** Seconds. */
  start: number
  end: number
  text: string
}

const TIME = /^((?:\d+:)?\d\d:\d\d\.\d{3}) --> ((?:\d+:)?\d\d:\d\d\.\d{3})/

const seconds = (time: string) => time.split(':').reduce((sum, part) => sum * 60 + Number(part), 0)

const ENTITIES: Record<string, string> = { '&lt;': '<', '&gt;': '>', '&nbsp;': ' ', '&amp;': '&' }
const plain = (text: string) => text.replace(/<[^>]*>/g, '').replace(/&(?:lt|gt|nbsp|amp);/g, e => ENTITIES[e]!)

/** The cues of a WebVTT file, their lines joined, without tags. */
export function parseCues(vtt: string): Cue[] {
  return vtt.replace(/\r\n?/g, '\n').split(/\n{2,}/).flatMap((block) => {
    const lines = block.trim().split('\n')
    const at = lines.findIndex(l => TIME.test(l))
    if (at < 0) return []
    const [, start, end] = TIME.exec(lines[at]!)!
    return [{ start: seconds(start!), end: seconds(end!), text: plain(lines.slice(at + 1).join(' ')) }]
  })
}

/** The chapters in whole seconds, each with the words spoken in it. */
export function videoChapters(chaptersVtt: string, captionsVtt: string): VideoChapter[] {
  const chapters = parseCues(chaptersVtt)
  const cues = parseCues(captionsVtt)
  return chapters.map((chapter, i) => {
    const from = i ? chapter.start : 0
    const to = chapters[i + 1]?.start ?? Infinity
    return {
      title: chapter.text,
      start: Math.round(chapter.start),
      end: Math.round(chapter.end),
      text: cues.filter(c => c.start >= from && c.start < to).map(c => c.text).join(' '),
    }
  })
}
