import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';
import { TallyLoader } from './TallyLoader';

type Variant = 'primary' | 'secondary' | 'outlined' | 'elevated' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Shows the Tally loader before the label and disables the button. */
  loading?: boolean;
}

/**
 * Tally buttons.
 *   primary   = solid orange     secondary = soft grey fill
 *   outlined  = black outline    elevated  = raised on a card
 *   ghost     = text button      danger    = solid red
 */
export const buttonVariantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-accent-on shadow-key hover:bg-accent-hover active:translate-y-[3px] active:bg-accent-pressed active:shadow-none',
  secondary: 'bg-ink/[0.07] text-ink hover:bg-ink/10 active:bg-ink/[0.14]',
  outlined: 'border border-ink text-ink hover:bg-ink/5 active:bg-ink/10',
  elevated: 'bg-surface-raised text-accent shadow-soft hover:bg-surface-sunk',
  ghost: 'bg-transparent text-accent hover:bg-ink/5 active:bg-ink/10',
  danger: 'bg-danger text-solid-on hover:brightness-105 active:brightness-95'
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-10 gap-1.5 px-4 text-sm font-semibold rounded-control',
  md: 'h-12 gap-2 px-6 text-sm font-semibold rounded-control',
  lg: 'h-14 gap-2 px-8 text-base font-semibold leading-snug rounded-control'
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, disabled, className, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        // whitespace-nowrap + shrink-0: a label never wraps, and the button keeps its width next to a long title.
        'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap transition-[transform,background-color,filter,box-shadow] duration-150 ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
        'disabled:pointer-events-none disabled:bg-ink/10 disabled:text-ink/40 disabled:shadow-none disabled:active:translate-y-0',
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
