// One <url> of the sitemap. A tip with a video carries it, in the same words
// as the VideoObject of its page (videoSchema).
import { type FeatureVideo, videoSchema } from '../../app/data/feature-videos.ts'

export const VIDEO_NAMESPACE = 'http://www.google.com/schemas/sitemap-video/1.1'

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&apos;' }
const escapeXml = (text: string) => text.replace(/[&<>"']/g, c => ESCAPES[c]!)

export function sitemapUrl(origin: string, path: string, watch?: { video: FeatureVideo, title: string }): string {
  return `<url><loc>${origin}${path}</loc>${watch ? videoEntry(origin, watch.video, watch.title) : ''}</url>`
}

function videoEntry(origin: string, video: FeatureVideo, title: string): string {
  const schema = videoSchema(video, origin)
  const tags = {
    thumbnail_loc: schema.thumbnailUrl,
    title,
    description: schema.description,
    content_loc: schema.contentUrl,
    player_loc: schema.embedUrl,
    duration: String(video.seconds),
    publication_date: schema.uploadDate,
  }
  const xml = Object.entries(tags).map(([tag, value]) => value ? `<video:${tag}>${escapeXml(value)}</video:${tag}>` : '')
  return `<video:video>${xml.join('')}</video:video>`
}
