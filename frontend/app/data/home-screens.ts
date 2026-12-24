import { featureVideosFor, type FeatureVideo } from './feature-videos.ts'
import { FEATURE_PAGES, type FeatureId } from './features.ts'

// «See it in action» on the home page: a tab shows the video of its feature
// page once there is one made on the current app, the shot until then.
export type HomeScreen = {
  id: FeatureId
  label: string
  // public/features/<shot>.webp and <shot>-390.webp, 1600×1000 and 780×1560.
  shot?: string
}

export const HOME_SCREENS: HomeScreen[] = [
  { id: 'sentry', label: 'Errors', shot: 'home/error' },
  { id: 'traces', label: 'Traces', shot: 'home/trace' },
  { id: 'logs', label: 'Logs', shot: 'home/logs' },
  { id: 'metrics', label: 'Metrics', shot: 'home/metrics' },
  { id: 'email', label: 'Email', shot: 'home/mail' },
  { id: 'sms', label: 'SMS' },
  { id: 'llm', label: 'LLM calls', shot: 'home/llm' },
]

export const screenVideo = (id: FeatureId): FeatureVideo | undefined =>
  featureVideosFor(FEATURE_PAGES[id].to).find(v => v.isCurrent)
