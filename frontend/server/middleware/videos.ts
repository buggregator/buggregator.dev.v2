import { createReadStream, existsSync, statSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { sendStream } from 'h3'
import { parseByteRange, VIDEO_TYPES } from '../utils/byte-range'

// Video guides (frontend/videos, #9501) served with byte ranges: Safari plays
// a video only from a server that answers Range with 206, and seeking in every
// browser needs it. Nitro's static files (public/) answer 200 with the whole
// file and are served before any handler, so the videos live outside public/;
// the image copies them to /app/videos (.docker/Dockerfile).
const VIDEO_DIRS = [
  process.env.VIDEO_DIR,
  resolve(process.cwd(), 'videos'),
].filter((dir): dir is string => !!dir)

let videoDir: string | null | undefined
const findVideoDir = () => {
  if (videoDir === undefined) videoDir = VIDEO_DIRS.find(dir => existsSync(dir)) ?? null
  return videoDir
}

export default defineEventHandler((event) => {
  const method = event.method
  if (method !== 'GET' && method !== 'HEAD') return
  const path = getRequestURL(event).pathname
  if (!path.startsWith('/videos/')) return

  const dir = findVideoDir()
  // Only a plain file name of a known type: no paths, no other files.
  const name = path.slice('/videos/'.length)
  const type = VIDEO_TYPES[extname(name).slice(1)]
  if (!dir || !type || name !== basename(name) || name.startsWith('.')) return
  const file = join(dir, name)
  if (!existsSync(file)) return

  const { size, mtime } = statSync(file)
  setResponseHeaders(event, {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400',
    'Last-Modified': mtime.toUTCString(),
  })

  const range = parseByteRange(getRequestHeader(event, 'range'), size)
  if (range === 'unsatisfiable') {
    setResponseStatus(event, 416)
    setResponseHeader(event, 'Content-Range', `bytes */${size}`)
    return ''
  }
  const { start, end } = range ?? { start: 0, end: size - 1 }
  if (range) {
    setResponseStatus(event, 206)
    setResponseHeader(event, 'Content-Range', `bytes ${start}-${end}/${size}`)
  }
  setResponseHeader(event, 'Content-Length', end - start + 1)
  if (method === 'HEAD') return ''
  return sendStream(event, createReadStream(file, { start, end }))
})
