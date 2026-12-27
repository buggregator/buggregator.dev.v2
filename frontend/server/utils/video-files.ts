import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

// Where the video files are: outside public/, so that server/middleware/videos.ts
// answers for them; the image copies them to /app/videos (.docker/Dockerfile).
const VIDEO_DIRS = [
  process.env.VIDEO_DIR,
  resolve(process.cwd(), 'videos'),
].filter((dir): dir is string => !!dir)

let videoDir: string | null | undefined

export function findVideoDir(): string | null {
  if (videoDir === undefined) videoDir = VIDEO_DIRS.find(dir => existsSync(dir)) ?? null
  return videoDir
}
