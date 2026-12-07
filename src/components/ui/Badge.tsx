import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'accent';

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-surface-container-highest text-ink-muted',
  success: 'bg-forest-container text-forest-on-container',
  warning: 'bg-saffron-container text-saffron-on-container',
  danger: 'bg-danger-container text-danger-on-container',
  accent: 'bg-accent-soft text-accent-on-soft'
};

export function Badge({
  tone = 'neutral',
  className,
  children
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-label-md',
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card bg-surface-container px-6 py-12 text-center">
      {Icon && (
        <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-accent-soft text-accent-on-soft [clip-path:none]">
          <Icon size={28} strokeWidth={1.9} />
        </div>
      )}
      <p className="font-serif text-headline-sm text-ink">{title}</p>
      <p className="max-w-xs text-sm text-ink-muted">{description}</p>
      {action}
    </div>
  );
}
