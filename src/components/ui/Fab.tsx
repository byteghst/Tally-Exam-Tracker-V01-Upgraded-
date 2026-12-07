import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from 'react';
import { clsx } from 'clsx';

interface FabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  /** With a label the button becomes an extended FAB. */
  label?: string;
  tone?: 'primary' | 'secondary' | 'tertiary';
  size?: 'md' | 'lg';
}

const TONES = {
  primary: 'bg-accent-soft text-accent-on-soft',
  secondary: 'bg-secondary-container text-secondary-on-container',
  tertiary: 'bg-tertiary-container text-tertiary-on-container'
};

/**
 * Floating action button (Material 3 Expressive): a large rounded square that
 * springs up under the thumb. Pass `label` for the extended version.
 * Sits above the bottom navigation bar on phones.
 */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(
  ({ icon, label, tone = 'primary', size = 'md', className, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={label ?? props['aria-label']}
      className={clsx(
        'morph state-layer fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-5 z-30 inline-flex items-center justify-center gap-3 shadow-float md:bottom-8 md:right-8',
        'active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        size === 'lg' ? 'h-24 min-w-24 rounded-[36px] active:rounded-[24px]' : 'h-14 min-w-14 rounded-[20px] active:rounded-[14px]',
        label ? 'px-5 text-title-md' : '',
        TONES[tone],
        className
      )}
      {...props}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  )
);
Fab.displayName = 'Fab';
