import { type HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  /** Marks the one or two cards per screen that should stand out: tinted with the soft orange. */
  accented?: boolean;
  /** Card style. `filled` (default) is a raised sheet with a hairline, `elevated` adds a shadow, `outlined` sits on the page tone, `tonal` is the soft orange tint. */
  variant?: 'filled' | 'elevated' | 'outlined' | 'tonal';
}

const VARIANTS = {
  filled: 'border border-border bg-surface-raised text-ink',
  elevated: 'border border-border bg-surface-raised text-ink shadow-raise',
  outlined: 'border border-border bg-surface text-ink',
  tonal: 'bg-accent-soft text-ink'
};

/**
 * Surface primitive (the name is historical): a raised sheet with rounded
 * corners and a hairline edge. Interactive cards press like a button.
 */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ interactive, accented, variant = 'filled', className, ...props }, ref) => (
    <div
      ref={ref}
      className={clsx(
        'relative rounded-card',
        accented ? 'bg-accent-soft text-ink' : VARIANTS[variant],
        interactive && 'cursor-pointer transition-transform duration-300 ease-out active:scale-[0.98]',
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = 'GlassCard';
