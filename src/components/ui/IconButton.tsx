import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

type Tone = 'standard' | 'filled' | 'tonal' | 'outlined';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
}

const TONES: Record<Tone, string> = {
  standard: 'text-ink-muted',
  filled: 'bg-accent text-accent-on',
  tonal: 'bg-secondary-container text-secondary-on-container',
  outlined: 'border border-outline text-ink-muted'
};

const SIZES = {
  sm: 'h-9 w-9 rounded-[18px] active:rounded-[10px]',
  md: 'h-11 w-11 rounded-[22px] active:rounded-[12px]',
  lg: 'h-14 w-14 rounded-[28px] active:rounded-[16px]'
};

/** Material icon button: round, squares off while pressed. `selected` fills it with the primary container. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ tone = 'standard', label, size = 'md', selected, className, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={selected}
      className={clsx(
        'morph state-layer inline-flex shrink-0 items-center justify-center active:scale-95',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        SIZES[size],
        selected ? 'bg-accent-soft text-accent-on-soft' : TONES[tone],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
IconButton.displayName = 'IconButton';
