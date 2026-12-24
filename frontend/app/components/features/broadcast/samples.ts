import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// Run for real (#12168): Laravel 13.49, Reverb 1.15, pusher-php-server 7.3,
// pusher (Node.js) 5.3, against server 2.23.0 passing on to Reverb.
export const EVENT_SAMPLES: CodeTab[] = [
  {
    id: 'laravel',
    label: 'Laravel event',
    lang: 'php',
    code: `final class OrderStatusUpdated implements ShouldBroadcast
{
    use Dispatchable;

    public function __construct(private Order $order) {}

    public function broadcastOn(): Channel
    {
        return new PrivateChannel("orders.{$this->order->id}");
    }

    public function broadcastAs(): string
    {
        return 'order.status';
    }

    // Without it only public properties are sent: here none.
    public function broadcastWith(): array
    {
        return [
            'order' => $this->order->only('id', 'status', 'tracking'),
            'items' => $this->order->items,
        ];
    }
}`,
  },
  {
    id: 'pusher',
    label: 'Laravel + Pusher',
    lang: 'env',
    code: `# .env
BROADCAST_CONNECTION=pusher
PUSHER_HOST=127.0.0.1
PUSHER_PORT=8000
PUSHER_SCHEME=http`,
  },
  {
    id: 'node',
    label: 'Node.js',
    lang: 'js',
    code: `const pusher = new Pusher({
  appId: '1001', key: 'app-key', secret: 'app-secret',
  host: '127.0.0.1', port: '8000', useTLS: false,
})

await pusher.trigger('private-orders.20418', 'order.status', {
  order: { id: 20418, status: 'shipped', tracking: 'NW20418DE' },
})`,
  },
]

export const REVERB_ENV = `REVERB_HOST=127.0.0.1
REVERB_PORT=8000
REVERB_SCHEME=http`

export const BROWSER_ENV = `VITE_REVERB_HOST=localhost
VITE_REVERB_PORT=8080
VITE_REVERB_SCHEME=http`
