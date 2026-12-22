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
        // Tally is black, orange and white. Surfaces are white (light) or black
        // (dark); `raised` is the card tone, `sunk` and `deep` are the recessed
        // tones used for fields, tracks and quiet chips.
        surface: {
          DEFAULT: rgb('surface'),
          raised: rgb('surface-raised'),
          sunk: rgb('surface-sunk'),
          deep: rgb('surface-deep')
        },
        ink: {
          DEFAULT: rgb('ink'),
          muted: rgb('ink-muted'),
          faint: rgb('ink-faint')
        },
        // The one brand accent: the orange stroke of the logo. `on` = text that
        // sits on top of it. `text-accent` is remapped to the readable `ink` shade below.
        accent: {
          DEFAULT: rgb('accent'),
          soft: rgb('accent-soft'),
          on: rgb('on-accent'),
          hover: rgb('accent-hover'),
          pressed: rgb('accent-pressed'),
          border: rgb('accent-border'),
          ink: rgb('accent-ink')
        },
        // Text on fixed-colour solids (danger, forest...); never follows the accent.
        'solid-on': rgb('on-solid'),
        // Supporting colours for categories, charts and states.
        forest: rgb('forest'),
        saffron: rgb('saffron'),
        rose: rgb('rose'),
        accent2: rgb('saffron'),
        border: rgb('border'),
        success: rgb('forest'),
        warning: rgb('saffron'),
        danger: rgb('danger'),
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
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        sheet: 'var(--radius-sheet)'
      },
      // Flat and quiet: a resting card barely lifts, sheets and popups lift more.
      // `key` is the hard bottom edge used on pressable keys.
      boxShadow: {
        soft: '0 1px 2px rgb(var(--shadow) / 0.06)',
        key: '0 3px 0 0 rgb(var(--shadow) / 0.28)',
        raise: '0 2px 4px rgb(var(--shadow) / 0.08), 0 12px 24px -12px rgb(var(--shadow) / 0.2)',
        sheet: '0 -10px 40px -12px rgb(var(--shadow) / 0.3)'
      },
      spacing: {
        'safe-top': 'max(env(safe-area-inset-top), 14px)',
        'safe-bottom': 'max(env(safe-area-inset-bottom), 14px)'
      }
    }
  },
  plugins: []
} satisfies Config;
