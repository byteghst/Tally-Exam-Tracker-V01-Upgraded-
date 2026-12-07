import { useId } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { clsx } from 'clsx';
import { spring } from '@/lib/motion';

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
  const groupId = useId();
  return (
    <div className="flex flex-col gap-2" role="group" aria-label={label}>
      {label && <p className="eyebrow">{label}</p>}
      <div className={clsx('flex gap-1 rounded-full bg-surface-container-highest p-1', className)}>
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
                'relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-label-lg capitalize transition-colors duration-300 ease-effects',
                'disabled:pointer-events-none disabled:opacity-35',
                active ? (option.color ? solid : 'text-secondary-on-container') : 'text-ink-muted hover:text-ink'
              )}
            >
              {active && (
                <motion.span
                  layoutId={groupId}
                  transition={spring}
                  className={clsx('absolute inset-0 rounded-full', option.color ?? 'bg-secondary-container')}
                />
              )}
              {active && <Check size={15} strokeWidth={3} className="relative shrink-0" />}
              <span className="relative">{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
