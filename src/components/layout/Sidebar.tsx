import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { clsx } from 'clsx';
import { TallyMark } from '@/components/ui/TallyMark';
import { NAV_ITEMS } from './navConfig';
import { spring } from '@/lib/motion';

/**
 * Material 3 Expressive navigation rail / drawer for wide screens. Collapsed it
 * is a slim rail (icon over nothing, pill indicator); expanded it is a modal-style
 * drawer with the labels beside the icons.
 */
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={clsx(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-r-outline-variant bg-surface-container-lowest transition-[width] duration-500 ease-spatial md:flex',
        collapsed ? 'w-[96px]' : 'w-[280px] '
      )}
    >
      <div className={clsx('flex items-center gap-3 px-7 pb-4 pt-8', collapsed && 'justify-center px-0')}>
        <TallyMark size={30} className="shrink-0" />
        {!collapsed && <span className="font-serif text-headline-md leading-none text-ink">Tally</span>}
      </div>

      <nav className={clsx('flex-1 space-y-1 px-3 pt-2', collapsed && 'flex flex-col items-center')}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={item.label}
            className={({ isActive }) =>
              clsx(
                'state-layer relative flex items-center rounded-full text-label-lg transition-colors duration-300',
                collapsed ? 'h-14 w-14 justify-center' : 'h-14 gap-3 px-5',
                isActive ? 'text-secondary-on-container' : 'text-ink-muted hover:text-ink'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-indicator"
                    transition={spring}
                    className="absolute inset-0 rounded-full bg-secondary-container"
                  />
                )}
                <item.icon
                  size={22}
                  strokeWidth={isActive ? 2.3 : 1.9}
                  fill={isActive ? 'currentColor' : 'none'}
                  fillOpacity={isActive ? 0.2 : 0}
                  className="relative shrink-0"
                />
                {!collapsed && <span className={clsx('relative text-title-sm', isActive && 'font-bold')}>{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className={clsx(
          'state-layer m-3 flex h-12 items-center justify-center gap-2 rounded-full text-ink-muted active:rounded-xl',
          collapsed ? 'w-12 self-center' : ''
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        {!collapsed && <span className="text-label-lg">Collapse</span>}
      </button>
    </aside>
  );
}
