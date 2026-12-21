import { Check } from 'lucide-react';
import { clsx } from 'clsx';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  /** Tailwind background class for this option's selected state (defaults to the secondary container). */
  color?: string;
  disabled?: boolean;
}

interface SegmentedProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}

/**
 * Material segmented button: a connected row with an outline. The chosen
 * segment is filled by a shape that springs from the old choice to the new one
 * and shows a check.
 */
export function Segmented<T extends string>({ options, value, onChange, label, className }: SegmentedProps<T>) {
  const activeIndex = options.findIndex((o) => o.value === value);
  const activeColor = options[activeIndex]?.color ?? 'bg-secondary-container';
  return (
    <div className="flex flex-col gap-2" role="group" aria-label={label}>
      {label && <p className="eyebrow">{label}</p>}
      <div className={clsx('relative flex gap-1 rounded-full bg-surface-container-highest p-1', className)}>
        {activeIndex >= 0 && (
          <span
            aria-hidden
            className={clsx('pointer-events-none absolute bottom-1 left-1 top-1 rounded-full transition-transform duration-200 ease-emphasized', activeColor)}
            style={{
              width: `calc((100% - ${8 + (options.length - 1) * 4}px) / ${options.length})`,
              transform: `translateX(calc(${activeIndex * 100}% + ${activeIndex * 4}px))`
            }}
          />
        )}
        {options.map((option) => {
          const active = option.value === value;
          const solid = option.color && option.color !== 'bg-accent' ? 'text-solid-on' : 'text-accent-on';
          return (
            <button
              key={option.value}
              type="button"
              disabled={option.disabled}
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={clsx(
                'relative flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-label-lg capitalize transition-colors duration-300 ease-effects',
                'disabled:pointer-events-none disabled:opacity-35',
                active ? (option.color ? solid : 'text-secondary-on-container') : 'text-ink-muted hover:text-ink'
              )}
            >
              {active && <Check size={15} strokeWidth={3} className="relative shrink-0" />}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
