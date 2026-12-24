import type { RunId } from './profile'

// The December report of Northwind: what is wrong with it and what each of
// the two fixes does. The numbers are checked against profiles.json by
// tests/profiler.test.ts.
export const HOT_FUNCTION = 'NumberFormatter::__construct'
export const SLOW_CREATE = 'App\\Money::create'

export type StoryPart = string | { strong: string }

export const STORY: Record<RunId, StoryPart[]> = {
  none: ['The December report lists 800 orders and runs 800 queries, one for each. ', { strong: 'Fix that first?' }, ' Try the switch below.'],
  orders: ['800 queries are now one, and the page is ', { strong: '7.4 ms' }, ' faster. The queries were not the problem. Look at the widest bar at the bottom.'],
  formatter: ['One changed line, ', { strong: '213.7 ms' }, ' gone. The report made a new formatter for every price. The 800 queries are still there and take 10.6 ms.'],
  both: ['From 242.6 to 21.8 ms. The formatter gave 213.7 of it, the queries 7.0.'],
}

export type DiffLine = { mark: '−' | '+' | ' ', code: string }
export type Fix = { title: string, before: string, diff: DiffLine[] }

export const FIXES: [Fix, Fix] = [
  {
    title: 'One query instead of 800',
    before: 'one query per order',
    diff: [
      { mark: '−', code: 'foreach ($orders as $order) {' },
      { mark: '−', code: '    $this->linesOf($order[\'id\']);' },
      { mark: '−', code: '}' },
      { mark: '+', code: '$this->load(array_column($orders, \'id\'));' },
    ],
  },
  {
    title: 'One formatter instead of 4,015',
    before: 'one formatter per price',
    diff: [
      { mark: '−', code: '$formatter = $this->create();' },
      { mark: '+', code: '$formatter = $this->formatter ??= $this->create();' },
      { mark: ' ', code: '' },
      { mark: ' ', code: '$formatter->formatCurrency($cents / 100, \'EUR\');' },
    ],
  },
]
