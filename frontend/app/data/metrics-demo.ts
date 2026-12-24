import { activeRange, stepClock, type Metric, type MetricSet } from '../shared/lib/metrics/metric.ts'

// The story of /features/metrics: one slow payment provider seen in five
// services. Each step marks one chart; the shaded minutes are the same on all.

export type StoryStep = { metric: string, label: string, text: string }

export const metricByName = (set: MetricSet, name: string): Metric => {
  const metric = set.metrics.find(m => m.name === name)
  if (!metric) throw new Error(`No metric ${name}`)
  return metric
}

/** The minutes when payments time out, read from the data. */
export const troubleRange = (set: MetricSet) =>
  activeRange(metricByName(set, 'payments.failed').split!.find(s => s.label === 'timeout')!.values)!

export const STORY_START = 'One slow provider, seen in five services. Go through it step by step.'

export const storySteps = (set: MetricSet): StoryStep[] => [
  { metric: 'payments.failed', label: 'Timeouts', text: `At ${stepClock(set, troubleRange(set)[0])} payments start to time out.` },
  { metric: 'payment.provider.duration', label: 'Provider', text: 'The payment provider answers in seconds, not in 0.6 s.' },
  { metric: 'checkout.duration', label: 'Checkout', text: 'Checkout waits for it: p95 goes up at the same minute.' },
  { metric: 'orders.placed', label: 'Orders', text: 'Customers leave: fewer orders are placed.' },
  { metric: 'queue.jobs.waiting', label: 'Queue', text: 'The emails queue grows behind it.' },
]

/** On a phone the wall starts with the charts of the story. */
export const PHONE_CHARTS = 5
