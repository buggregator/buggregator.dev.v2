import PrimeUI from 'tailwindcss-primeui'

export default {
  content: [
    './app/components/**/*.vue',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/plugins/**/*.ts',
    './app/composables/**/*.ts',
    './app/app.vue',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Sans"', 'system-ui', 'sans-serif'],
        'mono-display': ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        // Landing fonts
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      colors: {
        // Every colour is a role of the brand book (app/assets/css/brand-tokens.css),
        // so theme('colors.…') follows the nearest [data-theme].
        'section-dark': 'var(--bg)',
        'section-mid': 'var(--bg-soft)',

        // Surfaces
        'landing-deepest': 'var(--bg)',
        'landing-base': 'var(--bg-soft)',
        'landing-surface': 'var(--surface)',
        'landing-elevated': 'var(--surface-2)',

        // Borders; `hover` is also the edge of a field and of a second button.
        'landing-border-subtle': 'var(--line)',
        'landing-border': 'var(--line)',
        'landing-border-hover': 'var(--line-strong)',

        // Text
        'on-dark': {
          primary: 'var(--text)',
          secondary: 'var(--text-2)',
          muted: 'var(--text-3)',
        },

        // Links, borders of the chosen thing, focus.
        accent: {
          DEFAULT: 'var(--link)',
          hover: 'var(--link-hover)',
          subtle: 'var(--action-soft)',
          // Fill behind white text.
          strong: 'var(--action)',
          'strong-hover': 'var(--action-hover)',
          'strong-press': 'var(--action-press)',
        },
        // The one orange thing of a picture.
        hot: {
          DEFAULT: 'var(--accent)',
          text: 'var(--accent-text)',
          soft: 'var(--accent-soft)',
          on: 'var(--on-accent)',
        },

        // Code
        code: {
          bg: 'var(--code-bg)',
          border: 'var(--line)',
          text: 'var(--code-text)',
          keyword: 'var(--code-key)',
          string: 'var(--code-str)',
          number: 'var(--code-num)',
          comment: 'var(--code-dim)',
          prompt: 'var(--code-dim)',
        },

        // States
        ok: { DEFAULT: 'var(--ok)', bg: 'var(--ok-bg)', line: 'var(--ok-line)' },
        warn: { DEFAULT: 'var(--warn)', bg: 'var(--warn-bg)', line: 'var(--warn-line)' },
        err: { DEFAULT: 'var(--err)', bg: 'var(--err-bg)', line: 'var(--err-line)' },

        // Event types
        sentry: '#f43f5e',
        profiler: '#a78bfa',
        smtp: '#f59e0b',
        'http-dump': '#22c55e',
        ray: '#06b6d4',
        monolog: '#6b7280',
        'var-dump': '#ef4444',
        sms: '#c084fc',
      },
      fontSize: {
        '2xs': ['0.7rem', { lineHeight: '1.1rem' }],
        hero: ['3.75rem', { lineHeight: '1.02', letterSpacing: '-0.048em' }],
        'hero-sm': ['2.625rem', { lineHeight: '1.02', letterSpacing: '-0.048em' }],
        section: ['2.5rem', { lineHeight: '1.06', letterSpacing: '-0.04em' }],
      },
      animation: {
        fadeInUp: 'fadeInUp 400ms ease-out both',
        'pulse-dot': 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.05)',
        'card-hover': '0 4px 20px rgba(0,0,0,0.12), 0 8px 32px rgba(0,0,0,0.08)',
        showcase: '0 25px 50px rgba(0,0,0,0.15), 0 10px 20px rgba(0,0,0,0.10)',
        'code-block': '0 8px 24px rgba(0,0,0,0.40)',
      },
    },
  },
  plugins: [PrimeUI],
}
