import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { TallyLoader } from './TallyLoader';

type Variant = 'primary' | 'secondary' | 'tertiary' | 'outlined' | 'elevated' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Shows the Tally loader before the label and disables the button. */
  loading?: boolean;
}

/**
 * Material 3 Expressive buttons.
 *   primary   = filled        secondary = tonal (secondary container)
 *   tertiary  = tonal, tertiary colours
 *   outlined  = outline       elevated  = raised on a container
 *   ghost     = text button   danger    = filled, error colours
 */
export const buttonVariantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-accent-on',
  secondary: 'bg-secondary-container text-secondary-on-container',
  tertiary: 'bg-tertiary-container text-tertiary-on-container',
  outlined: 'border border-outline text-accent',
  elevated: 'bg-surface-container-low text-accent shadow-soft',
  ghost: 'bg-transparent text-accent',
  danger: 'bg-danger text-solid-on'
};

// Fully round at rest; the corners square off while pressed (shape morph).
const sizeClasses: Record<Size, string> = {
  sm: 'h-9 gap-1.5 px-4 text-label-lg rounded-[18px] active:rounded-[10px]',
  md: 'h-11 gap-2 px-6 text-label-lg rounded-[22px] active:rounded-[12px]',
  lg: 'h-14 gap-2 px-8 text-title-md rounded-[28px] active:rounded-[14px]'
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, disabled, className, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        // whitespace-nowrap + shrink-0: a label never wraps, and the button keeps its width next to a long title.
        'morph state-layer inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap',
        'active:scale-[0.97]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
        'disabled:pointer-events-none disabled:bg-ink/10 disabled:text-ink/40 disabled:shadow-none disabled:active:scale-100',
        buttonVariantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {loading && (
        <TallyLoader size={26} tone={variant === 'primary' || variant === 'danger' ? 'onAccent' : 'default'} />
      )}
      {children}
    </button>
  )
);
Button.displayName = 'Button';
