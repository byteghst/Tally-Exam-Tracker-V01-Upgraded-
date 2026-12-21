import { type HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  /** Marks the one or two cards per screen that should stand out: filled with the primary container. */
  accented?: boolean;
  /** Card style. `filled` (default) is a tonal container, `elevated` adds a shadow, `outlined` a hairline, `tonal` the secondary container. */
  variant?: 'filled' | 'elevated' | 'outlined' | 'tonal' | 'tertiary';
}

const VARIANTS = {
  filled: 'border border-outline-variant bg-surface-container-lowest text-ink',
  elevated: 'border border-outline-variant bg-surface-container-lowest text-ink shadow-raise',
  outlined: 'border border-outline-variant bg-surface text-ink',
  tonal: 'bg-secondary-container text-secondary-on-container',
  tertiary: 'bg-tertiary-container text-tertiary-on-container'
};

/**
 * Surface primitive (the name is historical). A Material 3 card: a tonal
 * container with big rounded corners and no outline by default. Interactive
 * cards get a state layer and press like a button.
 */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ interactive, accented, variant = 'filled', className, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx(
        'relative rounded-card',
        accented ? 'bg-accent-soft text-accent-on-soft' : VARIANTS[variant],
        interactive && 'state-layer cursor-pointer transition-transform duration-300 ease-spatial active:scale-[0.98]',
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = 'GlassCard';
