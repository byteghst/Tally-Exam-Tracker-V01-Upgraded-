import type { Config } from 'tailwindcss';

const rgb = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: {
        wide: { raw: '(min-width: 768px) and (orientation: landscape)' },
        // A phone asking for the desktop site: a wide, tall viewport.
        deskphone: { raw: '(min-width: 900px) and (max-width: 1100px) and (orientation: portrait)' }
      },
      colors: {
        // Surfaces: page, then five container tones (lowest = closest to the page).
        surface: {
          DEFAULT: rgb('surface'),
          dim: rgb('surface-dim'),
          bright: rgb('surface-bright'),
          raised: rgb('surface-raised'),
          'container-lowest': rgb('sc-lowest'),
          'container-low': rgb('sc-low'),
          container: rgb('sc'),
          'container-high': rgb('sc-high'),
          'container-highest': rgb('sc-highest')
        },
        ink: {
          DEFAULT: rgb('ink'),
          muted: rgb('ink-muted'),
          faint: rgb('ink-faint')
        },
        outline: {
          DEFAULT: rgb('outline'),
          variant: rgb('outline-variant')
        },
        // Primary. Kept under the app's old name `accent`; `primary` is the same colour.
        accent: {
          DEFAULT: rgb('accent'),
          soft: rgb('accent-soft'),
          'on-soft': rgb('on-accent-soft'),
          on: rgb('on-accent'),
          hover: rgb('accent-hover'),
          pressed: rgb('accent-pressed'),
          border: rgb('accent-border'),
          ink: rgb('accent-ink')
        },
        primary: {
          DEFAULT: rgb('accent'),
          container: rgb('accent-soft'),
          'on-container': rgb('on-accent-soft'),
          on: rgb('on-accent')
        },
        secondary: {
          DEFAULT: rgb('secondary'),
          container: rgb('secondary-container'),
          'on-container': rgb('on-secondary-container'),
          on: rgb('on-secondary')
        },
        tertiary: {
          DEFAULT: rgb('tertiary'),
          container: rgb('tertiary-container'),
          'on-container': rgb('on-tertiary-container'),
          on: rgb('on-tertiary')
        },
        'secondary-on-container': rgb('on-secondary-container'),
        'tertiary-on-container': rgb('on-tertiary-container'),
        inverse: {
          surface: rgb('inverse-surface'),
          'on-surface': rgb('inverse-on-surface'),
          primary: rgb('inverse-primary')
        },
        // Text on fixed-colour solids (danger, forest...).
        'solid-on': rgb('on-solid'),
        forest: { DEFAULT: rgb('forest'), container: rgb('forest-container'), 'on-container': rgb('on-forest-container') },
        saffron: { DEFAULT: rgb('saffron'), container: rgb('saffron-container'), 'on-container': rgb('on-saffron-container') },
        rose: { DEFAULT: rgb('rose'), container: rgb('rose-container'), 'on-container': rgb('on-rose-container') },
        accent2: rgb('saffron'),
        border: rgb('border'),
        success: rgb('forest'),
        warning: rgb('saffron'),
        danger: {
          DEFAULT: rgb('danger'),
          container: rgb('danger-container'),
          'on-container': rgb('on-danger-container')
        },
        scrim: rgb('scrim')
      },
      textColor: {
        accent: { DEFAULT: rgb('accent-ink') }
      },
      fontFamily: {
        sans: ['"Lexend Variable"', '"Anek Bangla Variable"', '"Tiro Bangla"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', '"Anek Bangla Variable"', 'system-ui', 'sans-serif'],
        numeric: ['"Bricolage Grotesque Variable"', '"Anek Bangla Variable"', 'system-ui', 'sans-serif'],
        serif: ['"Bricolage Grotesque Variable"', '"Anek Bangla Variable"', 'system-ui', 'sans-serif'],
        quote: ['"Literata Variable"', '"Tiro Bangla"', 'Georgia', 'serif'],
        hand: ['"Caveat Variable"', '"Anek Bangla Variable"', 'cursive']
      },
      // Material type scale. Use as text-title-md, text-display-lg ...
      fontSize: {
        'display-lg': ['3.5625rem', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '700' }],
        'display-md': ['2.8125rem', { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '700' }],
        'display-sm': ['2.25rem', { lineHeight: '1.12', letterSpacing: '-0.02em', fontWeight: '680' }],
        'headline-lg': ['2rem', { lineHeight: '1.15', letterSpacing: '-0.015em', fontWeight: '650' }],
        'headline-md': ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '650' }],
        'headline-sm': ['1.5rem', { lineHeight: '1.25', fontWeight: '640' }],
        'title-lg': ['1.375rem', { lineHeight: '1.3', fontWeight: '620' }],
        'title-md': ['1rem', { lineHeight: '1.4', letterSpacing: '0.01em', fontWeight: '640' }],
        'title-sm': ['0.875rem', { lineHeight: '1.4', letterSpacing: '0.01em', fontWeight: '640' }],
        'label-lg': ['0.875rem', { lineHeight: '1.3', letterSpacing: '0.01em', fontWeight: '620' }],
        'label-md': ['0.75rem', { lineHeight: '1.3', letterSpacing: '0.03em', fontWeight: '620' }],
        'label-sm': ['0.6875rem', { lineHeight: '1.3', letterSpacing: '0.04em', fontWeight: '620' }]
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        sheet: 'var(--radius-sheet)',
        // Material shape scale
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '28px',
        '3xl': '32px',
        '4xl': '48px'
      },
      // Material elevation: soft shadows in the scheme's own shadow colour.
      boxShadow: {
        soft: '0 1px 2px rgb(var(--shadow) / 0.06)',
        key: '0 3px 0 0 rgb(var(--scrim) / 0.3)',
        raise: '0 1px 2px rgb(var(--shadow) / 0.12), 0 2px 6px 2px rgb(var(--shadow) / 0.08)',
        float: '0 4px 8px 3px rgb(var(--shadow) / 0.1), 0 1px 3px rgb(var(--shadow) / 0.14)',
        sheet: '0 -4px 24px -4px rgb(var(--shadow) / 0.22)',
        glass: 'none',
        'glass-lg': 'none'
      },
      transitionTimingFunction: {
        spatial: 'var(--ease-spatial)',
        'spatial-fast': 'var(--ease-spatial-fast)',
        'spatial-slow': 'var(--ease-spatial-slow)',
        effects: 'var(--ease-effects)',
        emphasized: 'var(--ease-emphasized)'
      },
      backdropBlur: { glass: '0px' },
      backgroundImage: { 'app-gradient': 'none' },
      spacing: {
        'safe-top': 'max(env(safe-area-inset-top), 14px)',
        'safe-bottom': 'max(env(safe-area-inset-bottom), 14px)'
      }
    }
  },
  plugins: []
} satisfies Config;
