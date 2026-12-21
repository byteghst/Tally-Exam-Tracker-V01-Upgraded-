import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { MoreHorizontal } from 'lucide-react';
import { clsx } from 'clsx';
import { NAV_ITEMS } from './navConfig';
import { EASE_OUT, EASE_SPATIAL } from '@/lib/motion';

/** Dims the page behind the open More bar. Ignores touches the moment it starts fading out. */
function Scrim({ onClick }: { onClick: () => void }) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      className="fixed inset-0 z-30 bg-scrim/35 md:hidden"
      style={{ pointerEvents: isPresent ? 'auto' : 'none' }}
      onClick={onClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    />
  );
}

export function BottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = NAV_ITEMS.filter((i) => i.primary);
  const secondary = NAV_ITEMS.filter((i) => !i.primary);
  const { pathname } = useLocation();
  // Slot under the highlight: a primary tab, or the More button after them. -1 hides it.
  const activeSlot = moreOpen
    ? primary.length
    : primary.findIndex((i) => pathname === i.path || pathname.startsWith(`${i.path}/`));

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [moreOpen]);

  return (
    <>
      <AnimatePresence>{moreOpen && <Scrim key="more-scrim" onClick={() => setMoreOpen(false)} />}</AnimatePresence>

      <nav
        className={clsx(
          'fixed inset-x-0 bottom-0 z-40 w-full max-w-full overflow-visible border-t border-t-outline-variant bg-surface-container-lowest pb-safe-bottom md:hidden',
        )}
        aria-label="Primary"
      >
        <AnimatePresence initial={false}>
          {moreOpen && (
            <motion.div
              key="more-bar"
              id="more-bar"
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.5, ease: EASE_SPATIAL }}
              className="absolute inset-x-0 bottom-full overflow-hidden rounded-t-card border-t border-t-outline-variant bg-surface-container-lowest"
            >
              <ul className="space-y-0.5 px-2 pb-1 pt-3">
                {secondary.map((item, i) => (
                  <motion.li
                    key={item.path}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: EASE_OUT }}
                  >
                    <NavLink
                      to={item.path}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        clsx(
                          'state-layer flex items-center gap-4 rounded-full px-5 py-3.5 text-title-md',
                          isActive ? 'bg-secondary-container text-secondary-on-container' : 'text-ink'
                        )
                      }
                    >
                      <item.icon size={22} className="shrink-0" strokeWidth={2} />
                      {item.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative mx-auto flex w-full max-w-md items-stretch">
          <span
            aria-hidden
            data-pill
            className="pointer-events-none absolute left-0 top-2.5 flex justify-center transition-[transform,opacity] duration-200 ease-emphasized"
            style={{
              width: `${100 / (primary.length + 1)}%`,
              transform: `translateX(${Math.max(activeSlot, 0) * 100}%)`,
              opacity: activeSlot < 0 ? 0 : 1
            }}
          >
            <span className="h-8 w-16 max-w-full rounded-full bg-accent-soft" />
          </span>
          {primary.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'relative flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 pb-2 pt-3 text-label-md transition-colors duration-300',
                  isActive ? 'text-ink' : 'text-ink-muted active:text-ink'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    size={22}
                    strokeWidth={isActive ? 2.3 : 1.8}
                    fill={isActive ? 'currentColor' : 'none'}
                    fillOpacity={isActive ? 0.2 : 0}
                    className={clsx('relative mt-[5px] shrink-0 transition-colors', isActive && 'text-accent-on-soft')}
                  />
                  <span className={clsx('relative mt-1 block max-w-full whitespace-nowrap', isActive && 'font-bold')}>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}

          <button
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            aria-controls="more-bar"
            aria-label="More"
            className={clsx(
              'relative flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 pb-2 pt-3 text-label-md transition-colors duration-300',
              moreOpen ? 'text-ink' : 'text-ink-muted active:text-ink'
            )}
          >
            <MoreHorizontal
              size={22}
              strokeWidth={moreOpen ? 2.4 : 1.9}
              className={clsx('relative mt-[5px] shrink-0', moreOpen && 'text-secondary-on-container')}
            />
            <span className={clsx('relative mt-1 block max-w-full whitespace-nowrap', moreOpen && 'font-bold')}>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
