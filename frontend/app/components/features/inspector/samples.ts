import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// Run against 2.23.0 (#12159): Laravel 13.49, inspector-laravel 5.0.0,
// inspector-php 3.19.1. Two lines in .env are enough.
export const ENV = `INSPECTOR_URL=http://inspector@127.0.0.1:8000
INSPECTOR_INGESTION_KEY=test   # any value works, it is not checked`

const MIDDLEWARE = `// bootstrap/app.php: commands and queue jobs report by themselves,
// web requests need this middleware
use Inspector\\Laravel\\Middleware\\WebRequestMonitoring;

->withMiddleware(function (Middleware $middleware): void {
    $middleware->appendToGroup('web', WebRequestMonitoring::class);
})`

const PHP_CLIENT = `use Inspector\\Configuration;
use Inspector\\Inspector;

$config = new Configuration('test');
$config->setUrl('http://inspector@127.0.0.1:8000');
$inspector = new Inspector($config);`

const PHP_RUN = `$inspector->startTransaction('orders:export')->setType('command');
$rows = $inspector->addSegment(
    fn () => $db->query('select * from orders')->fetchAll(),
    'sqlite', 'select * from orders');
$inspector->transaction()->setResult('success');`

export const IN_CODE: CodeTab[] = [
  { id: 'env', label: 'Laravel, .env', lang: 'env', code: ENV },
  { id: 'requests', label: 'Laravel, requests', lang: 'php', code: MIDDLEWARE },
  { id: 'php', label: 'PHP', lang: 'php', code: `${PHP_CLIENT}\n\n${PHP_RUN}` },
]

export const API_ANSWER = `$ curl -s 'http://127.0.0.1:8000/api/events?type=inspector&limit=1' \\
  | jq '.data[0].payload[0] | {name, type, result, duration, memory_peak}'
# {
#   "name": "orders:export",
#   "type": "command",
#   "result": "error",
#   "duration": 1855.34,
#   "memory_peak": 125.22
# }`

export const SETUP: CodeTab[] = [
  { id: 'laravel', label: 'Laravel', code: `$ composer require inspector-apm/inspector-laravel\n\n# .env\n${ENV}` },
  { id: 'requests', label: 'Laravel, requests', lang: 'php', code: MIDDLEWARE },
  { id: 'php', label: 'PHP', lang: 'php', code: `// composer require inspector-apm/inspector-php\n${PHP_CLIENT}` },
]

// The controller of the invoice, before and after the PDF has a name.
export const CONTROLLER = {
  unnamed: [
    { text: '$order = Order::where(\'number\', $number)->firstOrFail();' },
    { text: '$vat   = Http::post($url, [\'total\' => $order->total]);' },
    { text: '$pdf   = $invoice->pdf($order);', isLit: true },
    { text: 'return view(\'invoice\', compact(\'order\', \'vat\', \'pdf\'));' },
  ],
  named: [
    { text: '$order = Order::where(\'number\', $number)->firstOrFail();' },
    { text: '$vat   = Http::post($url, [\'total\' => $order->total]);' },
    { text: '$pdf   = inspector()->addSegment(', isLit: true },
    { text: '    fn () => $invoice->pdf($order), \'pdf\', "invoice $number");', isLit: true },
    { text: 'return view(\'invoice\', compact(\'order\', \'vat\', \'pdf\'));' },
  ],
}
