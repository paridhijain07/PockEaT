import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        accent: 'var(--accent)',
        'accent-deep': 'var(--accent-deep)',
        'accent-soft': 'var(--accent-soft)',
        ok: 'var(--ok)',
        warn: 'var(--warn)',
        bad: 'var(--bad)',
        plum: 'var(--plum)',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '24px',
        btn: '16px',
        sheet: '28px',
        pill: '999px',
      },
      boxShadow: {
        warm: '0 8px 30px rgba(120, 70, 20, 0.10)',
        'warm-sm': '0 4px 14px rgba(120, 70, 20, 0.08)',
        'warm-lg': '0 18px 50px rgba(100, 55, 15, 0.16)',
        glow: '0 8px 24px rgba(252, 128, 25, 0.34)',
      },
    },
  },
  plugins: [],
} satisfies Config;
