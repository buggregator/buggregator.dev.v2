import type { FeatureId } from './features.ts'

// Feature page → the line to its case under «Goes well with».
export const FEATURE_CASES: Partial<Record<FeatureId, { to: string, text: string }>> = {
  requestTimeline: { to: '/cases/laravel-slow-checkout-n-plus-one', text: 'Case: an N+1 query behind a slow Laravel checkout' },
  queues: { to: '/cases/laravel-slow-checkout-n-plus-one', text: 'Case: a slow checkout and a receipt that failed twice' },
  mock: { to: '/cases/test-declined-card-slow-payment-api', text: 'Case: test declined cards and slow payment APIs' },
}
