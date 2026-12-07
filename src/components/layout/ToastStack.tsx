import { motion } from 'framer-motion';
import { AlertTriangle, Check } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { useUIStore, TOAST_DURATION_MS } from '@/store/uiStore';
import { spring } from '@/lib/motion';

/**
 * Material snackbars: inverse-surface containers with a round status mark
 * (green = done, red = problem), the message, an optional action, and a thin
 * progress line that runs out as the message leaves. They spring up above the
 * navigation bar and sink away when dismissed.
 *
 * The stack itself ignores touches (only a message's own action button takes
 * them), so nothing here can ever sit on top of the app and block it.
 */
export function ToastStack() {
  const { toasts, dismissToast } = useUIStore();
  const seconds = TOAST_DURATION_MS / 1000;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[70] mx-auto flex w-full max-w-md flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const isError = toast.tone === 'error';
          return (
            <motion.div
              key={toast.id}
              layout
              role="status"
              initial={{ opacity: 0, y: 40, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={spring}
              className="relative flex w-full items-center gap-3 overflow-hidden rounded-[20px] bg-inverse-surface py-2.5 pl-2.5 pr-3 text-inverse-on-surface shadow-float"
            >
              <span
                aria-hidden
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-solid-on ${isError ? 'bg-danger' : 'bg-forest'}`}
              >
                {isError ? <AlertTriangle size={17} strokeWidth={2.4} /> : <Check size={18} strokeWidth={2.8} />}
              </span>

              <p className="min-w-0 flex-1 text-label-lg">{toast.message}</p>

              {toast.action && (
                <button
                  onClick={() => {
                    toast.action?.onClick();
                    dismissToast(toast.id);
                  }}
                  className="state-layer pointer-events-auto shrink-0 rounded-full px-3 py-1.5 text-label-lg text-inverse-primary"
                >
                  {toast.action.label}
                </button>
              )}

              <motion.span
                aria-hidden
                className="absolute bottom-0 left-0 h-[3px] origin-left rounded-full bg-inverse-primary/70"
                style={{ width: '100%' }}
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: seconds, ease: 'linear' }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
