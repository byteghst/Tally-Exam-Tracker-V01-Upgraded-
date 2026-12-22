import { type ButtonHTMLAttributes, type ReactNode, forwardRef } from 'react';
import { clsx } from 'clsx';

interface FabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  /** With a label the button grows into a pill with the text beside the icon. */
  label?: string;
}

/**
 * Floating add button: solid orange with a hard bottom edge, pressing down
 * like a key. Sits above the bottom navigation bar on phones.
 */
export const Fab = forwardRef<HTMLButtonElement, FabProps>(({ icon, label, className, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    aria-label={label ?? props['aria-label']}
    className={clsx(
      'fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-5 z-30 inline-flex h-14 min-w-14 items-center justify-center gap-2.5 rounded-full bg-accent text-accent-on shadow-key md:bottom-8 md:right-8',
      'transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-accent-hover active:translate-y-[3px] active:bg-accent-pressed active:shadow-none',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
      label ? 'px-5 text-base font-semibold' : '',
      className
    )}
    {...props}
  >
    {icon}
    {label && <span>{label}</span>}
  </button>
));
Fab.displayName = 'Fab';
