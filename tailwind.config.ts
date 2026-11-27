import type { Config } from 'tailwindcss'

/**
 * Chero Store — design tokens (Phase 3 → v2 recolor)
 * Palette: warm off-white paper + deep royal-blue ink + champagne gold.
 * Gold/blue extracted from the logo; off-white is the new dominant surface
 * (SKR-inspired "floating product on paper" direction). Type/spacing/radius
 * scales are the only values used across components.
 */
const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#F7F4EC',
          secondary: '#EFE9DC',
        },
        fg: {
          primary: '#12304F',
          muted: '#5F6F87',
        },
        // Deep royal blue — used for dark brand panels (footer, film moments)
        // and for text set on gold buttons.
        ink: '#0E2A47',
        accent: {
          gold: '#C9A961',
          'gold-bright': '#E1B73E',
          blue: '#1E5AA8',
        },
        border: {
          hairline: 'rgba(18, 48, 79, 0.12)',
        },
        status: {
          pending: '#5F6F87',
          confirmed: '#1E5AA8',
          'out-for-delivery': '#B5893A',
          delivered: '#4C8C60',
          cancelled: '#C0564F',
          danger: '#C0564F',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Bebas Neue', 'Impact', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-arabic)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        eyebrow: ['11px', { lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.2em' }],
        'body-sm': ['14px', { lineHeight: '1.5', fontWeight: '400', letterSpacing: '0' }],
        body: ['16px', { lineHeight: '1.5', fontWeight: '400', letterSpacing: '0' }],
        h3: ['20px', { lineHeight: '1.2', fontWeight: '400', letterSpacing: '0.04em' }],
        h2: ['28px', { lineHeight: '1.15', fontWeight: '400', letterSpacing: '0.04em' }],
        'h1-mobile': ['40px', { lineHeight: '1.1', fontWeight: '400', letterSpacing: '0.04em' }],
        'h1-desktop': ['64px', { lineHeight: '1.05', fontWeight: '400', letterSpacing: '0.04em' }],
        'hero-display': [
          'clamp(72px, 10vw, 132px)',
          { lineHeight: '0.95', fontWeight: '400', letterSpacing: '0.04em' },
        ],
      },
      spacing: {
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        5: '24px',
        6: '32px',
        7: '48px',
        8: '64px',
        9: '96px',
        10: '128px',
      },
      borderRadius: {
        sm: '2px',
        md: '4px',
        lg: '8px',
      },
      maxWidth: {
        measure: '65ch',
      },
      boxShadow: {
        float: '0 40px 80px -40px rgba(18, 48, 79, 0.30)',
      },
      transitionTimingFunction: {
        cinematic: 'ease-in-out',
      },
      transitionDuration: {
        cinematic: '800ms',
        micro: '180ms',
      },
    },
  },
  plugins: [],
}
export default config
