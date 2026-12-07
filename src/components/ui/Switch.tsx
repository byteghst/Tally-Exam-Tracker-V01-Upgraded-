import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { clsx } from 'clsx';
import { springBouncy } from '@/lib/motion';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

/**
 * Material 3 switch: a 52x32 track. Off, a small outlined thumb; on, a bigger
 * thumb with a check springs across and the track fills with the primary colour.
 */
export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        'group relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-300 ease-effects',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
        checked ? 'bg-accent' : 'border-2 border-outline bg-surface-container-highest'
      )}
    >
      <motion.span
        aria-hidden
        className={clsx(
          'absolute top-1/2 grid place-items-center rounded-full transition-colors duration-300',
          checked ? 'bg-accent-on text-accent' : 'bg-outline'
        )}
        initial={false}
        animate={{
          x: checked ? 22 : 6,
          y: '-50%',
          width: checked ? 24 : 16,
          height: checked ? 24 : 16
        }}
        whileTap={{ width: 28, height: 28 }}
        transition={springBouncy}
      >
        {checked && <Check size={14} strokeWidth={3.2} />}
      </motion.span>
    </button>
  );
}

/** A labelled row with a switch on the right, shown as a tonal tile. */
export function ToggleRow({
  label,
  hint,
  checked,
  onChange
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-control bg-surface-container-highest px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-title-sm text-ink">{label}</p>
        {hint && <p className="mt-0.5 text-label-md font-normal text-ink-muted">{hint}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
