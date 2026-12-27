import type { CodeTab } from '~/components/features/page/CodeTabs.vue'

// How a profile gets to Buggregator. The two of IN_CODE were run against
// server 2.23.0 (#12112: spiral-packages/profiler 1.3, sentry/sentry 4.40);
// the frameworks are as in docs config/xhprof.md.
export const IN_CODE: CodeTab[] = [
  {
    id: 'sentry-php',
    label: 'Sentry SDK',
    lang: 'php',
    code: `\\Sentry\\init([
    'dsn' => 'http://sentry@127.0.0.1:8000/1',
    'traces_sample_rate' => 1.0,
    'profiles_sample_rate' => 1.0,
]);`,
  },
  {
    id: 'xhprof',
    label: 'XHProf, any PHP',
    lang: 'php',
    code: `// composer require --dev spiral-packages/profiler
use SpiralPackages\\Profiler\\{DriverFactory, Profiler};
use SpiralPackages\\Profiler\\Storage\\WebStorage;
use Symfony\\Component\\HttpClient\\NativeHttpClient;

$profiler = new Profiler(
    storage: new WebStorage(new NativeHttpClient(), 'http://127.0.0.1:8000/api/profiler/store'),
    driver: DriverFactory::detect(), // leaves PHP's own functions out
    appName: 'northwind',
    tags: ['env' => 'local'],
);

$profiler->start();
// your code
$profiler->end();`,
  },
]

export const FRAMEWORKS: CodeTab[] = [
  {
    id: 'laravel',
    label: 'Laravel',
    code: `$ pecl install xhprof
$ composer require --dev maantje/xhprof-buggregator-laravel

# .env
XHPROF_ENABLED=true
PROFILER_ENDPOINT=http://127.0.0.1:8000/api/profiler/store`,
  },
  {
    id: 'symfony',
    label: 'Symfony',
    code: `$ pecl install xhprof
$ composer require --dev velpl/buggregator-profiler-bundle:^0.3

# config/packages/buggregator_profiler.yaml
buggregator_profiler:
    enabled: true
    application_name: 'My app'
    profiler_url: 'http://127.0.0.1:8000'`,
  },
  {
    id: 'spiral',
    label: 'Spiral',
    code: `$ pecl install xhprof
$ composer require --dev spiral/profiler:^3.0
# then add Spiral\\Profiler\\ProfilerBootloader and its middleware

# .env
PROFILER_ENDPOINT=http://127.0.0.1:8000/api/profiler/store
PROFILER_APP_NAME="My app"`,
  },
  {
    id: 'sentry',
    label: 'Sentry SDK',
    code: `$ pecl install excimer

# .env, with sentry/sentry-laravel
SENTRY_LARAVEL_DSN=http://sentry@127.0.0.1:8000/1
SENTRY_TRACES_SAMPLE_RATE=1.0
SENTRY_PROFILES_SAMPLE_RATE=1.0`,
  },
]
