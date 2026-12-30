import type { HomeFeatureId } from './home-features.ts'

// «New in 2.24.0» on the home page: five features beside the plugins of the
// demo. The pictures are crops of the app (server d2a1252, frontend 4cd6e76c).
// Texts: home.news.items.<id>.
export const NEWS_PICTURE = { width: 720, height: 432 }
export const HOME_NEWS: { id: HomeFeatureId, src: string }[] = [
  { id: 'mcp', src: '/features/home/mcp-crop.webp' },
  { id: 'mock', src: '/features/home/mock-crop.webp' },
  { id: 'requestTimeline', src: '/features/home/request-timeline-crop.webp' },
  { id: 'email', src: '/features/home/email-crop.webp' },
  { id: 'testing', src: '/features/home/testing-crop.webp' },
]
